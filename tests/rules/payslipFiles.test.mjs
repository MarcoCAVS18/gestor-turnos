// tests/rules/payslipFiles.test.mjs
// Tries to break the Storage rules for payslip PDFs (F-14). Runs against its
// own emulators (other ports, a demo- project), never the dev ones:
//   npm run test:rules

import { readFileSync } from 'node:fs';
import { test, before, after, beforeEach } from 'node:test';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, updateDoc, Timestamp } from 'firebase/firestore';

const DAY = 24 * 60 * 60 * 1000;
const future = () => Timestamp.fromMillis(Date.now() + 30 * DAY);
const past = () => Timestamp.fromMillis(Date.now() - DAY);

const USERS = {
  alice: { isPremium: true, status: 'active', expiryDate: future() },
  free: null,
  expired: { isPremium: true, status: 'active', expiryDate: past() },
  trialOk: { isPremium: true, status: 'trialing', trialEnd: future() },
  trialOver: { isPremium: true, status: 'trialing', trialEnd: past() },
  cancelling: { isPremium: true, status: 'cancelling', expiryDate: future() },
  cancelled: { isPremium: false, status: 'cancelled' },
  grant: { isPremium: true, status: 'active', expiryDate: null }, // manual grant
  lying: { isPremium: true, status: 'incomplete' },
};

const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]); // %PDF-1.7
const meta = { contentType: 'application/pdf' };

let env;
const storageOf = (uid) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).storage();
const put = (uid, path, data = PDF, metadata = meta) => storageOf(uid).ref(path).put(data, metadata);
const read = (uid, path) => storageOf(uid).ref(path).getMetadata();

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-orary-rules',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
    storage: { rules: readFileSync('storage.rules', 'utf8') },
  });
});
after(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.clearStorage();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    for (const [uid, subscription] of Object.entries(USERS)) {
      await setDoc(doc(db, 'users', uid), subscription ? { subscription } : { name: uid });
    }
    await setDoc(doc(db, 'users', 'tester'), { isPremiumTest: true });
    // A file each for alice and the lapsed user, put there while premium
    await ctx.storage().ref('payslip-files/alice/0.pdf').put(PDF, meta);
    await ctx.storage().ref('payslip-files/expired/3.pdf').put(PDF, meta);
  });
});

test('premium users upload into their 52 slots', async () => {
  await assertSucceeds(put('alice', 'payslip-files/alice/1.pdf'));
  await assertSucceeds(put('alice', 'payslip-files/alice/51.pdf'));
  await assertSucceeds(put('alice', 'payslip-files/alice/0.pdf')); // replace
  for (const uid of ['trialOk', 'cancelling', 'grant']) {
    await assertSucceeds(put(uid, `payslip-files/${uid}/7.pdf`));
  }
});

test('no slot beyond 51, no other file names, no subfolders', async () => {
  for (const name of ['52.pdf', '99.pdf', '100.pdf', '00.pdf', '01.pdf', '-1.pdf', 'a.pdf', '1.PDF', '1.pdf.html', '1', '.pdf', '1.pdfx']) {
    await assertFails(put('alice', `payslip-files/alice/${name}`));
  }
  await assertFails(put('alice', 'payslip-files/alice/sub/1.pdf'));
  await assertFails(put('alice', 'payslip-files/1.pdf'));
  await assertFails(put('alice', 'other/alice/1.pdf'));
});

test('without a valid Premium nothing is uploaded', async () => {
  for (const uid of ['free', 'expired', 'trialOver', 'cancelled', 'lying', 'tester', 'nobody']) {
    await assertFails(put(uid, `payslip-files/${uid}/1.pdf`));
  }
});

test('a free user cannot make themselves Premium to get in', async () => {
  const db = env.authenticatedContext('free').firestore();
  await assertFails(updateDoc(doc(db, 'users', 'free'), { subscription: { isPremium: true, status: 'active' } }));
  await assertFails(updateDoc(doc(db, 'users', 'free'), { 'subscription.isPremium': true }));
  await assertFails(updateDoc(doc(db, 'users', 'free'), { isPremiumTest: true }));
  await assertFails(put('free', 'payslip-files/free/1.pdf'));
});

test('only PDFs under 2 MB, not empty, no custom metadata', async () => {
  await assertFails(put('alice', 'payslip-files/alice/2.pdf', new Uint8Array(2 * 1024 * 1024)));
  await assertSucceeds(put('alice', 'payslip-files/alice/2.pdf', new Uint8Array(2 * 1024 * 1024 - 1)));
  await assertFails(put('alice', 'payslip-files/alice/3.pdf', new Uint8Array(0)));
  for (const contentType of ['text/html', 'image/svg+xml', 'application/octet-stream', 'application/pdf; charset=utf-8', 'APPLICATION/PDF']) {
    await assertFails(put('alice', 'payslip-files/alice/4.pdf', PDF, { contentType }));
  }
  await assertFails(put('alice', 'payslip-files/alice/5.pdf', PDF, { contentType: 'application/pdf', customMetadata: { a: 'b' } }));
});

test('nobody touches another user folder', async () => {
  await assertFails(put('free', 'payslip-files/alice/1.pdf'));
  await assertFails(put('cancelling', 'payslip-files/alice/1.pdf')); // premium too
  await assertFails(read('free', 'payslip-files/alice/0.pdf'));
  await assertFails(storageOf('free').ref('payslip-files/alice/0.pdf').delete());
  await assertFails(storageOf('free').ref('payslip-files/alice').listAll());
  await assertFails(read(null, 'payslip-files/alice/0.pdf'));
  await assertFails(put(null, 'payslip-files/alice/1.pdf'));
});

test('the owner reads, lists and deletes, also after Premium lapses', async () => {
  await assertSucceeds(read('alice', 'payslip-files/alice/0.pdf'));
  await assertSucceeds(storageOf('alice').ref('payslip-files/alice').listAll());
  await assertSucceeds(read('expired', 'payslip-files/expired/3.pdf'));
  await assertFails(put('expired', 'payslip-files/expired/3.pdf')); // but no replacing
  await assertSucceeds(storageOf('expired').ref('payslip-files/expired/3.pdf').delete());
});

test('nobody can write their own file-deletion notice (server-only)', async () => {
  const db = env.authenticatedContext('alice').firestore();
  await assertFails(updateDoc(doc(db, 'users', 'alice'), { 'fileRetention.deleteAt': Date.now() + 365 * DAY }));
  await assertFails(updateDoc(doc(db, 'users', 'alice'), { fileRetention: null }));
  await assertFails(setDoc(doc(env.authenticatedContext('newbie').firestore(), 'users', 'newbie'), { fileRetention: {} }));
  await assertSucceeds(updateDoc(doc(db, 'users', 'alice'), { displayName: 'Alice' }));
});
