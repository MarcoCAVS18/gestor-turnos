// e2e/seed.mjs — fills the e2e emulators (never the dev ones) with known users.
// Run by playwright.config.mjs as globalSetup, after the emulators are up.
//
//   free@e2e.test      free plan, one job, a week of shifts
//   premium@e2e.test   Premium, two jobs, a month of shifts, a payslip
//   attacker@e2e.test  every text field is an XSS payload (see PAYLOADS)
// Password for all: test1234. Plus a public share link and an approved review
// carrying the same payloads, for the pages anyone can open.

import { createRequire } from 'node:module';
import { PROJECT, PORTS, USERS, PAYLOADS, SHARE_TOKEN } from './env.mjs';

process.env.FIRESTORE_EMULATOR_HOST = `127.0.0.1:${PORTS.firestore}`;
process.env.FIREBASE_AUTH_EMULATOR_HOST = `127.0.0.1:${PORTS.auth}`;
const require = createRequire(import.meta.url);
const admin = require('firebase-admin');

const DAY = 24 * 60 * 60 * 1000;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);

const RATES = { day: 30, afternoon: 32, night: 36, saturday: 40, sunday: 50, holidays: 75 };
const XSS = PAYLOADS.join(' ');

export default async function seed() {
  const app = admin.apps.length ? admin.app() : admin.initializeApp({ projectId: PROJECT });
  const auth = app.auth();
  const db = app.firestore();

  // Start from nothing each run
  await fetch(`http://127.0.0.1:${PORTS.firestore}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  await fetch(`http://127.0.0.1:${PORTS.auth}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' });

  const now = Date.now();
  const onboarded = { onboarding: { version: 2, purposes: ['earnings'], completedAt: admin.firestore.Timestamp.now() } };
  const settings = (language = 'es') => ({ settings: { language, currency: 'AUD', holidayCountry: 'AU' } });

  for (const [key, u] of Object.entries(USERS)) {
    const user = await auth.createUser({ uid: u.uid, email: u.email, password: u.password, displayName: key === 'attacker' ? XSS.slice(0, 200) : u.name, emailVerified: true });
    const doc = {
      email: u.email,
      displayName: user.displayName,
      ...onboarded,
      ...settings(u.language),
      subscription: u.premium
        ? { isPremium: true, plan: 'premium', status: 'active', expiryDate: admin.firestore.Timestamp.fromMillis(now + 365 * DAY) }
        : { isPremium: false, status: 'free' },
    };
    await db.doc(`users/${u.uid}`).set(doc);
  }

  const work = async (uid, id, over = {}) => db.doc(`works/${id}`).set({
    userId: uid, name: 'Café Central', type: 'regular', active: true, color: '#EC4899',
    baseRate: 30, rates: RATES, createdAt: new Date(now - 60 * DAY), updatedAt: new Date(now - 60 * DAY), ...over,
  });
  const shift = async (uid, workId, daysAgo, start = '09:00', end = '17:00', over = {}) => {
    const d = iso(now - daysAgo * DAY);
    await db.collection('shifts').add({
      userId: uid, workId, type: 'regular', date: d, startDate: d, endDate: d, startTime: start, endTime: end,
      crossesMidnight: false, createdAt: new Date(), updatedAt: new Date(), ...over,
    });
  };

  // free: one job, a week
  await work(USERS.free.uid, 'free-work');
  for (let i = 1; i <= 5; i += 1) await shift(USERS.free.uid, 'free-work', i);

  // premium: two jobs, a month, a night shift, a payslip
  await work(USERS.premium.uid, 'prem-cafe');
  await work(USERS.premium.uid, 'prem-farm', { name: 'Berry Farm', color: '#10B981', australia88Eligible: true, postcode: '4870' });
  for (let i = 1; i <= 26; i += 1) await shift(USERS.premium.uid, i % 3 ? 'prem-cafe' : 'prem-farm', i, i % 4 ? '08:00' : '14:00', i % 4 ? '16:30' : '22:00');
  const night = iso(now - 2 * DAY);
  await db.collection('shifts').add({
    userId: USERS.premium.uid, workId: 'prem-cafe', type: 'regular', date: night, startDate: night, endDate: iso(now - DAY),
    startTime: '22:00', endTime: '06:00', crossesMidnight: true, createdAt: new Date(), updatedAt: new Date(),
  });

  // attacker: payloads in every text field the app shows
  await work(USERS.attacker.uid, 'evil-work', { name: XSS.slice(0, 120), description: XSS, color: 'red;background:url(javascript:alert(1))' });
  for (let i = 1; i <= 3; i += 1) await shift(USERS.attacker.uid, 'evil-work', i, '09:00', '17:00', { notes: XSS, description: XSS });
  await db.collection('payslips').add({
    userId: USERS.attacker.uid, employer: XSS.slice(0, 100), fileName: `${PAYLOADS[0]}.pdf`, periodStart: iso(now - 14 * DAY), periodEnd: iso(now - DAY),
    gross: 1000, tax: 100, net: 900, hours: 30, createdAt: new Date(),
  });

  // Public surfaces
  await db.doc(`shared_works/${SHARE_TOKEN}`).set({
    workData: { name: XSS.slice(0, 120), description: XSS, color: '#EC4899', baseRate: 30, rates: RATES },
    sharedBy: USERS.attacker.uid, isPublic: true, active: true, usesCount: 0, usageLimit: 10,
    createdAt: new Date(), expiresAt: new Date(now + 2 * DAY),
  });
  await db.doc(`feedback/${USERS.attacker.uid}`).set({
    userId: USERS.attacker.uid, status: 'approved', rating: 5, comment: XSS, displayName: XSS.slice(0, 100), isAnonymous: false,
    createdAt: new Date(),
  });
}
