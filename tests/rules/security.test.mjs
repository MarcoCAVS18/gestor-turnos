// tests/rules/security.test.mjs
// Attacks on the Firestore rules, as another signed-in user ("mallory"), as
// nobody, and as the owner trying to give themselves what only the server may
// set. Runs against its own emulators (demo- project), never the dev ones:
//   npm run test:rules
// Every test here must pass. A failing one is a hole: fix the rules, not the test.

import { readFileSync } from 'node:fs';
import { test, describe, before, after, beforeEach } from 'node:test';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import {
  doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, query, where,
  serverTimestamp, Timestamp, increment,
} from 'firebase/firestore';

const DAY = 24 * 60 * 60 * 1000;
const lastMonth = () => Timestamp.fromMillis(Date.now() - 40 * DAY);

let env;
const db = (uid, token) => (uid ? env.authenticatedContext(uid, token) : env.unauthenticatedContext()).firestore();
const alice = () => db('alice', { email: 'alice@x.test' });
const mallory = () => db('mallory', { email: 'mallory@x.test' });
const anon = () => db(null);

const OWNED = ['works', 'shifts', 'payslips', 'liveSessions'];
const SERVER_ONLY = ['oauth_states', 'processed_webhooks', 'admin_audit', 'announcements', 'rate_limits', 'subscription_locks', 'config', 'blog_likes'];

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-orary-rules',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
after(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const d = ctx.firestore();
    await setDoc(doc(d, 'users', 'alice'), {
      email: 'alice@x.test',
      settings: { language: 'es' },
      subscription: { isPremium: false, status: 'free' },
      liveModeUsage: { monthlyCount: 3, lastResetDate: Timestamp.now() },
    });
    await setDoc(doc(d, 'users', 'premium'), {
      email: 'p@x.test',
      subscription: { isPremium: true, status: 'active', expiryDate: Timestamp.fromMillis(Date.now() + 5 * DAY) },
    });
    await setDoc(doc(d, 'users', 'alice', 'private', 'tokens'), { secret: 'x' });
    for (const c of OWNED) await setDoc(doc(d, c, `${c}-a`), { userId: 'alice', name: 'mine' });
    await setDoc(doc(d, 'shared_works', 'public-token'), { sharedBy: 'alice', isPublic: true, usesCount: 0, work: { name: 'Bar' } });
    await setDoc(doc(d, 'shared_works', 'private-token'), { sharedBy: 'alice', isPublic: false, usesCount: 0 });
    await setDoc(doc(d, 'feedback', 'alice'), { userId: 'alice', status: 'pending', rating: 5, comment: 'hi', displayName: 'A', isAnonymous: false });
    await setDoc(doc(d, 'feedback', 'bob'), { userId: 'bob', status: 'approved', rating: 5, comment: 'ok', displayName: 'B', isAnonymous: false });
    await setDoc(doc(d, 'trial_records', 'alice'), { usedAt: Timestamp.now() });
    for (const c of SERVER_ONLY) await setDoc(doc(d, c, 'x'), { v: 1 });
  });
});

describe('users: nobody else gets in', () => {
  test('another user or nobody cannot read, list, write or delete a profile', async () => {
    for (const who of [mallory(), anon()]) {
      await assertFails(getDoc(doc(who, 'users', 'alice')));
      await assertFails(getDocs(collection(who, 'users')));
      await assertFails(setDoc(doc(who, 'users', 'alice'), { x: 1 }, { merge: true }));
      await assertFails(deleteDoc(doc(who, 'users', 'alice')));
    }
    await assertFails(setDoc(doc(mallory(), 'users', 'newvictim'), { subscription: { isPremium: false } }));
  });

  test('the owner reads their profile but never the private subcollection', async () => {
    await assertSucceeds(getDoc(doc(alice(), 'users', 'alice')));
    await assertFails(getDoc(doc(alice(), 'users', 'alice', 'private', 'tokens')));
    await assertFails(setDoc(doc(alice(), 'users', 'alice', 'private', 'tokens'), { secret: 'y' }));
  });
});

describe('users: the owner cannot give themselves Premium or server flags', () => {
  test('creating a profile with Premium or a server flag fails', async () => {
    const me = db('newbie', { email: 'n@x.test' });
    const ref = doc(me, 'users', 'newbie');
    await assertFails(setDoc(ref, { subscription: { isPremium: true, status: 'active' } }));
    await assertFails(setDoc(ref, { isPremiumTest: true }));
    await assertFails(setDoc(ref, { calendarToken: 'abc' }));
    await assertFails(setDoc(ref, { fileRetention: { warnedAt: 1 } }));
    await assertFails(setDoc(ref, { email: 'someone-else@x.test' })); // announcements go to this address
    await assertFails(setDoc(ref, { liveModeUsage: { monthlyCount: -50, lastResetDate: serverTimestamp() } }));
    await assertSucceeds(setDoc(ref, { email: 'n@x.test', subscription: { isPremium: false } }));
  });

  test('updating to Premium, stretching a real Premium or touching server fields fails', async () => {
    const ref = doc(alice(), 'users', 'alice');
    await assertFails(updateDoc(ref, { 'subscription.isPremium': true }));
    await assertFails(updateDoc(ref, { subscription: { isPremium: true, status: 'active' } }));
    await assertFails(updateDoc(ref, { isPremiumTest: true }));
    await assertFails(updateDoc(ref, { calendarToken: 'guess' }));
    await assertFails(updateDoc(ref, { email: 'other@x.test' }));
    await assertFails(updateDoc(ref, { fileRetention: null }));
    const paid = doc(db('premium', { email: 'p@x.test' }), 'users', 'premium');
    await assertFails(updateDoc(paid, { 'subscription.expiryDate': Timestamp.fromMillis(Date.now() + 9999 * DAY) }));
    await assertFails(updateDoc(paid, { 'subscription.status': 'active', 'subscription.trialEnd': null }));
    await assertSucceeds(updateDoc(ref, { 'settings.language': 'fr' }));
  });

  test('Live mode counter: no reset in the same month, no backdating, no jumps', async () => {
    const ref = doc(alice(), 'users', 'alice');
    await assertFails(updateDoc(ref, { liveModeUsage: { monthlyCount: 0, lastResetDate: serverTimestamp() } }));
    await assertFails(updateDoc(ref, { liveModeUsage: { monthlyCount: 2, lastResetDate: serverTimestamp() } }));
    await assertFails(updateDoc(ref, { liveModeUsage: { monthlyCount: 4, lastResetDate: lastMonth() } }));
    await assertFails(updateDoc(ref, { liveModeUsage: { monthlyCount: 4.5, lastResetDate: serverTimestamp() } }));
    await assertFails(updateDoc(ref, { liveModeUsage: { monthlyCount: '0', lastResetDate: serverTimestamp() } }));
    await assertFails(updateDoc(ref, { liveModeUsage: null }));
    await assertSucceeds(updateDoc(ref, { liveModeUsage: { monthlyCount: 4, lastResetDate: serverTimestamp() } }));
  });
});

describe('works, shifts, payslips and live sessions stay with their owner', () => {
  for (const c of OWNED) {
    test(`${c}: others cannot read, list, edit, delete, plant or take`, async () => {
      for (const who of [mallory(), anon()]) {
        await assertFails(getDoc(doc(who, c, `${c}-a`)));
        await assertFails(getDocs(collection(who, c)));
        await assertFails(getDocs(query(collection(who, c), where('userId', '==', 'alice'))));
        await assertFails(updateDoc(doc(who, c, `${c}-a`), { name: 'pwned' }));
        await assertFails(deleteDoc(doc(who, c, `${c}-a`)));
        await assertFails(setDoc(doc(who, c, `${c}-planted`), { userId: 'alice', name: 'planted' }));
      }
      await assertFails(updateDoc(doc(mallory(), c, `${c}-a`), { userId: 'mallory' }));
      // the owner cannot hand a document to someone else either
      await assertFails(updateDoc(doc(alice(), c, `${c}-a`), { userId: 'mallory' }));
      await assertFails(setDoc(doc(alice(), c, `${c}-nouser`), { name: 'no owner' }));
      await assertSucceeds(getDocs(query(collection(alice(), c), where('userId', '==', 'alice'))));
    });
  }
});

describe('shared works: a link must be known', () => {
  test('nobody can list share tokens, and private ones cannot be opened', async () => {
    for (const who of [mallory(), anon(), alice()]) {
      await assertFails(getDocs(collection(who, 'shared_works')));
      await assertFails(getDocs(query(collection(who, 'shared_works'), where('isPublic', '==', true))));
    }
    await assertFails(getDoc(doc(mallory(), 'shared_works', 'private-token')));
    await assertSucceeds(getDoc(doc(anon(), 'shared_works', 'public-token')));
  });

  test('others can only add one use, nothing else', async () => {
    const ref = doc(mallory(), 'shared_works', 'public-token');
    await assertFails(updateDoc(ref, { work: { name: '<img src=x onerror=alert(1)>' } }));
    await assertFails(updateDoc(ref, { isPublic: false }));
    await assertFails(updateDoc(ref, { sharedBy: 'mallory' }));
    await assertFails(updateDoc(ref, { usesCount: 50 }));
    await assertFails(updateDoc(ref, { usesCount: -1 }));
    await assertFails(updateDoc(doc(anon(), 'shared_works', 'public-token'), { usesCount: increment(1) }));
    await assertFails(updateDoc(doc(mallory(), 'shared_works', 'private-token'), { usesCount: increment(1) }));
    await assertFails(deleteDoc(ref));
    await assertSucceeds(updateDoc(ref, { usesCount: increment(1) }));
  });

  test('a share cannot be created in someone else\'s name or without isPublic', async () => {
    await assertFails(setDoc(doc(mallory(), 'shared_works', 'fake'), { sharedBy: 'alice', isPublic: true }));
    await assertFails(setDoc(doc(mallory(), 'shared_works', 'fake2'), { sharedBy: 'mallory' }));
    await assertFails(setDoc(doc(mallory(), 'shared_works', 'public-token'), { sharedBy: 'mallory', isPublic: true }));
  });
});

describe('reviews: nothing reaches the landing without moderation', () => {
  const review = (over = {}) => ({ userId: 'mallory', status: 'pending', rating: 5, comment: 'ok', displayName: 'M', isAnonymous: false, ...over });

  test('a user cannot approve, impersonate or oversize a review', async () => {
    const ref = doc(mallory(), 'feedback', 'mallory');
    await assertFails(setDoc(ref, review({ status: 'approved' })));
    await assertFails(setDoc(ref, review({ userId: 'alice' })));
    await assertFails(setDoc(doc(mallory(), 'feedback', 'alice'), review({ userId: 'alice' })));
    await assertFails(setDoc(ref, review({ rating: 6 })));
    await assertFails(setDoc(ref, review({ rating: 0 })));
    await assertFails(setDoc(ref, review({ comment: 'x'.repeat(2001) })));
    await assertFails(setDoc(ref, review({ displayName: 'x'.repeat(101) })));
    await assertFails(setDoc(ref, review({ comment: { html: '<script>' } })));
    await assertSucceeds(setDoc(ref, review()));
    await assertFails(deleteDoc(ref));
  });

  test('pending reviews stay private, approved ones are public', async () => {
    await assertFails(getDoc(doc(mallory(), 'feedback', 'alice')));
    await assertFails(getDoc(doc(anon(), 'feedback', 'alice')));
    await assertFails(getDocs(collection(anon(), 'feedback')));
    await assertSucceeds(getDocs(query(collection(anon(), 'feedback'), where('status', '==', 'approved'))));
    await assertSucceeds(getDoc(doc(alice(), 'feedback', 'alice')));
  });
});

describe('server-only collections are closed to every client', () => {
  for (const c of SERVER_ONLY) {
    test(`${c}`, async () => {
      for (const who of [alice(), mallory(), anon()]) {
        await assertFails(getDoc(doc(who, c, 'x')));
        await assertFails(getDocs(collection(who, c)));
        await assertFails(setDoc(doc(who, c, 'x'), { v: 2 }));
        await assertFails(setDoc(doc(who, c, 'new'), { v: 2 }));
        await assertFails(deleteDoc(doc(who, c, 'x')));
      }
    });
  }

  test('trial records: the owner reads theirs, nobody writes', async () => {
    await assertSucceeds(getDoc(doc(alice(), 'trial_records', 'alice')));
    await assertFails(getDoc(doc(mallory(), 'trial_records', 'alice')));
    await assertFails(deleteDoc(doc(alice(), 'trial_records', 'alice')));
    await assertFails(setDoc(doc(alice(), 'trial_records', 'alice'), { usedAt: null }));
  });

  test('a collection nobody planned for is closed', async () => {
    await assertFails(setDoc(doc(alice(), 'anything', 'x'), { v: 1 }));
    await assertFails(getDoc(doc(alice(), 'admins', 'alice')));
  });
});

describe('app_notices: everyone signed in reads them, only the server writes', () => {
  test('read when signed in, never written, listed or read signed out', async () => {
    await env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), 'app_notices', 'current'), { items: [] }));
    await assertSucceeds(getDoc(doc(alice(), 'app_notices', 'current')));
    await assertFails(getDoc(doc(anon(), 'app_notices', 'current')));
    await assertFails(getDocs(collection(alice(), 'app_notices')));
    await assertFails(getDoc(doc(alice(), 'app_notices', 'other')));
    await assertFails(setDoc(doc(alice(), 'app_notices', 'current'), { items: [{ id: 'x' }] }));
    await assertFails(deleteDoc(doc(alice(), 'app_notices', 'current')));
  });
});
