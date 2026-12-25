// tests/rules/fileRetentionJob.test.mjs
// The payslip-file retention job (functions/fileRetentionJob.js) against real
// Firestore and Storage emulators, with Auth and email faked: who gets warned,
// reminded, deleted or left alone, and that only the files go.
//   npm run test:rules   (its own emulators, never the dev ones)

import { createRequire } from 'node:module';
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

const require = createRequire(import.meta.url);
const { runPayslipFileRetention, cancelPendingNotices, automationsRef } = require('../../functions/fileRetentionJob.js');
const { loadTemplate, fillTemplate } = require('../../functions/emailService.js');

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2027, 5, 1, 3);
const PDF = Buffer.from('%PDF-1.7 test');

let app;
let db;
let bucket;
let sent;
let failFor;

// Auth: who exists, their address and when they last opened the app
const PEOPLE = {
  active: { email: 'active@x.test', lastActive: NOW - DAY },
  away: { email: 'away@x.test', lastActive: NOW - 200 * DAY, displayName: 'Ana López' },
  back: { email: 'back@x.test', lastActive: NOW - DAY },
  lapsed: { email: 'lapsed@x.test', lastActive: NOW - DAY },
  mailfail: { email: 'fail@x.test', lastActive: NOW - 200 * DAY },
  noemail: { email: null, lastActive: NOW - 400 * DAY },
  nofiles: { email: 'nofiles@x.test', lastActive: NOW - 400 * DAY },
};
const fakeAuth = {
  getUsers: async (ids) => ({
    users: ids.map(({ uid }) => PEOPLE[uid] && ({
      uid,
      email: PEOPLE[uid].email || undefined,
      displayName: PEOPLE[uid].displayName,
      metadata: { lastRefreshTime: new Date(PEOPLE[uid].lastActive).toUTCString(), lastSignInTime: null, creationTime: new Date(NOW - 500 * DAY).toUTCString() },
    })).filter(Boolean),
  }),
};
const fakeEmail = {
  loadTemplate,
  fillTemplate,
  sendEmail: async (msg) => {
    if (msg.to === failFor) throw new Error('Resend down');
    sent.push(msg);
  },
};
const run = (now) => runPayslipFileRetention({ db, bucket, auth: fakeAuth, emailService: fakeEmail, FieldValue, now, dryRun: false, pauseMs: 0 });
const files = async (uid) => (await bucket.getFiles({ prefix: `payslip-files/${uid}/` }))[0].length;
const retention = async (uid) => (await db.collection('users').doc(uid).get()).get('fileRetention');

before(() => {
  app = initializeApp({ projectId: 'demo-orary-rules', storageBucket: 'demo-orary-rules.appspot.com' }, 'retention');
  db = getFirestore(app);
  bucket = getStorage(app).bucket();
});
after(() => deleteApp(app));

beforeEach(async () => {
  sent = [];
  failFor = 'fail@x.test';
  await bucket.deleteFiles({ prefix: 'payslip-files/' }).catch(() => {});
  const grant = { isPremium: true, status: 'active', expiryDate: null };
  const users = {
    active: { subscription: grant, settings: { language: 'en' } },
    away: { subscription: grant, settings: { language: 'es' } },
    back: { subscription: grant, fileRetention: { reason: 'inactive', warnedAt: NOW - 10 * DAY, deleteAt: NOW + 20 * DAY } },
    lapsed: { subscription: { isPremium: true, status: 'active', expiryDate: Timestamp.fromMillis(NOW - 100 * DAY) } },
    mailfail: { subscription: grant },
    noemail: { subscription: grant },
    nofiles: { subscription: grant, fileRetention: { reason: 'inactive', warnedAt: NOW - 10 * DAY, deleteAt: NOW + 20 * DAY } },
  };
  for (const [uid, data] of Object.entries(users)) await db.collection('users').doc(uid).set(data);
  await automationsRef(db).set({ fileRetention: { enabled: true } });
  for (const uid of ['active', 'away', 'back', 'lapsed', 'mailfail', 'noemail']) {
    await bucket.file(`payslip-files/${uid}/0.pdf`).save(PDF, { contentType: 'application/pdf' });
  }
  await bucket.file('payslip-files/away/1.pdf').save(PDF, { contentType: 'application/pdf' });
  await db.collection('payslips').doc('away-1').set({ userId: 'away', gross: 1000, superannuation: 120, fileSlot: 1 });
  await db.collection('payslips').doc('active-0').set({ userId: 'active', gross: 900, fileSlot: 0 });
});

test('first run: warns the ones due, leaves the rest alone', async () => {
  const summary = await run(NOW);
  assert.deepStrictEqual(sent.map((m) => m.to).sort(), ['away@x.test', 'lapsed@x.test']);
  assert.match(sent.find((m) => m.to === 'away@x.test').subject, /Tus recibos en Orary se borran/);

  const away = await retention('away');
  assert.strictEqual(away.reason, 'inactive');
  assert.strictEqual(away.deleteAt, NOW + 30 * DAY);
  assert.strictEqual((await retention('lapsed')).reason, 'premium');

  assert.strictEqual(await retention('active'), undefined);
  assert.strictEqual(await retention('back'), undefined, 'came back: notice cancelled');
  assert.strictEqual(await retention('nofiles'), undefined, 'no files any more: notice closed');
  assert.strictEqual(await retention('mailfail'), undefined, 'email failed: nothing recorded, tried again tomorrow');
  assert.strictEqual(summary.failed, 1);
  assert.strictEqual(summary.skipped, 1); // noemail
  assert.strictEqual(await files('away'), 2, 'nothing deleted on the first day');
});

test('reminds 7 days before, then deletes only the files on the date', async () => {
  await run(NOW);
  sent = [];
  await run(NOW + 22 * DAY);
  assert.strictEqual(sent.length, 0, 'quiet until 7 days before');
  await run(NOW + 23 * DAY);
  assert.ok(sent.some((m) => m.to === 'away@x.test' && /^Recordatorio/.test(m.subject)));
  sent = [];
  await run(NOW + 24 * DAY);
  assert.ok(!sent.some((m) => m.to === 'away@x.test'), 'one reminder only');

  await run(NOW + 30 * DAY);
  assert.strictEqual(await files('away'), 0);
  const slip = (await db.collection('payslips').doc('away-1').get()).data();
  assert.strictEqual(slip.fileSlot, null);
  assert.strictEqual(slip.superannuation, 120, 'the figures stay');
  assert.strictEqual((await retention('away')).deletedAt, NOW + 30 * DAY);
  assert.strictEqual(await files('active'), 1, 'active user untouched');
  assert.strictEqual((await db.collection('payslips').doc('active-0').get()).get('fileSlot'), 0);
  assert.strictEqual(await files('mailfail'), 1, 'never deleted without the first email');
  assert.strictEqual(await files('noemail'), 1, 'never deleted without an address');
});

test('opening the app during the notice cancels it', async () => {
  await run(NOW);
  PEOPLE.away.lastActive = NOW + 5 * DAY;
  try {
    await run(NOW + 6 * DAY);
    assert.strictEqual(await retention('away'), undefined);
    await run(NOW + 31 * DAY);
    assert.strictEqual(await files('away'), 2);
  } finally {
    PEOPLE.away.lastActive = NOW - 200 * DAY;
  }
});

test('dry run sends nothing, writes nothing, deletes nothing', async () => {
  const summary = await runPayslipFileRetention({ db, bucket, auth: fakeAuth, emailService: fakeEmail, FieldValue, now: NOW + 400 * DAY, dryRun: true, pauseMs: 0 });
  assert.ok(summary.warned >= 2);
  assert.strictEqual(sent.length, 0);
  assert.strictEqual(await retention('away'), undefined);
  assert.strictEqual(await files('away'), 2);
});

test('switched off in admin: nothing is sent, written or deleted', async () => {
  await automationsRef(db).set({ fileRetention: { enabled: false } });
  const summary = await run(NOW + 400 * DAY);
  assert.strictEqual(summary.disabled, true);
  assert.strictEqual(sent.length, 0);
  assert.strictEqual(await retention('away'), undefined);
  assert.strictEqual(await files('away'), 2);
  await automationsRef(db).delete();
  assert.strictEqual((await run(NOW + 400 * DAY)).disabled, true, 'off until switched on');
});

test('switching off cancels the notices in progress; back on starts them over', async () => {
  await run(NOW);
  assert.ok((await retention('away')).deleteAt);
  const cancelled = await cancelPendingNotices({ db, FieldValue });
  assert.strictEqual(cancelled, 2); // away and lapsed (back and nofiles were closed by the run)
  assert.strictEqual(await retention('away'), undefined);
  assert.ok((await retention('lapsed')).lapsedSince, 'the lapsed date is kept');
  // Back on, long after the old date: a new 30-day notice, not a deletion
  sent = [];
  await run(NOW + 60 * DAY);
  assert.strictEqual(await files('away'), 2);
  assert.strictEqual((await retention('away')).deleteAt, NOW + 90 * DAY);
});

test('each run leaves its summary for the admin', async () => {
  await run(NOW);
  const lastRun = (await automationsRef(db).get()).get('fileRetention.lastRun');
  assert.strictEqual(lastRun.at, NOW);
  assert.strictEqual(lastRun.warned, 2);
  assert.strictEqual((await automationsRef(db).get()).get('fileRetention.enabled'), true, 'the switch is kept');
});
