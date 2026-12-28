// tests/functions/attacks.test.mjs
// Calls the real Cloud Functions (in the emulator) the way an attacker would:
// with no session, with a junk token, as a normal user calling admin
// functions, with someone else's calendar token or unsubscribe link, and
// with forged webhooks. Fake keys only (fake-env.mjs): nothing reaches Resend
// or Stripe. Run with: npm run test:security
// A failing test here is a hole: fix the function, not the test.

import { test, describe, before } from 'node:test';
import assert from 'node:assert';
import { createHmac } from 'node:crypto';
import { createRequire } from 'node:module';

const { signUid } = createRequire(import.meta.url)('../../functions/announcements.js');

const PROJECT = 'demo-orary-rules';
const AUTH = 'http://127.0.0.1:19099';
const FN = `http://127.0.0.1:15001/${PROJECT}/us-central1`;
const FS = `http://127.0.0.1:18080/v1/projects/${PROJECT}/databases/(default)/documents`;
const OWNER = { Authorization: 'Bearer owner' }; // emulator admin access, setup only

const CALLABLES = [
  'sendVerificationEmail', 'sendEmailChangeNotification', 'sendMFAEnrollmentNotification', 'sendSupportRequest',
  'adminSetPremiumStatus', 'adminGetReport', 'adminSetAutomation', 'adminModerateFeedback', 'adminSendAnnouncement',
  'adminSendBroadcast',
];
const ADMIN_CALLABLES = {
  adminSetPremiumStatus: { targetUserId: 'x', grant: true },
  adminGetReport: {},
  adminSetAutomation: { key: 'fileRetention', enabled: true },
  adminModerateFeedback: { feedbackId: 'x', status: 'approved' },
  adminSendAnnouncement: { mode: 'count' },
  adminSendBroadcast: { mode: 'send', content: { en: { title: 'x', text: 'x' } } },
};
const BEARER_ENDPOINTS = {
  createSubscription: 'POST', activateExistingSubscription: 'POST', cancelSubscription: 'POST',
  verifyAndActivateSubscription: 'POST', createBillingPortalSession: 'POST', getInvoices: 'GET',
  getCalendarToken: 'POST', parsePDF: 'POST',
};

const json = (r) => r.json().catch(() => ({}));

async function signUp(email) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'secret123', returnSecureToken: true }),
  });
  const b = await r.json();
  assert.ok(b.idToken, `sign up ${email}`);
  return { uid: b.localId, token: b.idToken };
}

async function signIn(email) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'secret123', returnSecureToken: true }),
  });
  return (await r.json()).idToken;
}

async function call(name, data = {}, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const r = await fetch(`${FN}/${name}`, { method: 'POST', headers, body: JSON.stringify({ data }) });
  const b = await json(r);
  return { http: r.status, status: b.error?.status, result: b.result, message: b.error?.message };
}

const fsGet = async (p) => json(await fetch(`${FS}/${p}`, { headers: OWNER }));
const fsSet = (p, fields) => fetch(`${FS}/${p}`, {
  method: 'PATCH', headers: { ...OWNER, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }),
});

let alice;
let mallory;
let admin;

before(async () => {
  const stamp = Date.now();
  alice = await signUp(`alice${stamp}@x.test`);
  mallory = await signUp(`mallory${stamp}@x.test`);
  admin = await signUp(`admin${stamp}@x.test`);
  // admin claim through the emulator's own API, then a fresh sign-in to get it in the token
  await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:update`, {
    method: 'POST', headers: { ...OWNER, 'Content-Type': 'application/json' },
    body: JSON.stringify({ localId: admin.uid, customAttributes: JSON.stringify({ admin: true }) }),
  });
  admin.token = await signIn(`admin${stamp}@x.test`);
  await fsSet(`users/${alice.uid}`, { subscription: { mapValue: { fields: { isPremium: { booleanValue: false } } } } });
});

describe('no session, no access', () => {
  for (const name of CALLABLES) {
    test(`${name} without a session`, async () => {
      const r = await call(name, {});
      // admin functions answer permission-denied before looking at the session; both refuse
      assert.ok(['UNAUTHENTICATED', 'PERMISSION_DENIED'].includes(r.status), `${name}: ${r.http} ${r.status}`);
    });
  }

  for (const [name, method] of Object.entries(BEARER_ENDPOINTS)) {
    test(`${name} without a token, and with a junk one`, async () => {
      for (const headers of [{}, { Authorization: 'Bearer not-a-token' }, { Authorization: 'Basic abc' }]) {
        const r = await fetch(`${FN}/${name}`, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: method === 'GET' ? undefined : '{}' });
        assert.ok([401, 403].includes(r.status), `${name} ${JSON.stringify(headers)} → ${r.status}`);
      }
    });
  }

  test('the cron endpoint wants its secret', async () => {
    for (const auth of [undefined, 'Bearer wrong', 'Bearer ']) {
      const r = await fetch(`${FN}/cleanExpiredShares`, { headers: auth ? { Authorization: auth } : {} });
      assert.strictEqual(r.status, 403);
    }
  });
});

describe('a normal user cannot use admin functions', () => {
  for (const [name, data] of Object.entries(ADMIN_CALLABLES)) {
    test(name, async () => {
      const r = await call(name, data, mallory.token);
      assert.strictEqual(r.status, 'PERMISSION_DENIED', `${name}: ${r.status} ${r.message}`);
    });
  }

  test('...and nothing changed: alice is still not Premium', async () => {
    await call('adminSetPremiumStatus', { targetUserId: alice.uid, grant: true }, mallory.token);
    const doc = await fsGet(`users/${alice.uid}`);
    assert.notStrictEqual(doc.fields?.subscription?.mapValue?.fields?.isPremium?.booleanValue, true);
  });

  test('the test harness is sound: a real admin gets through', async () => {
    const r = await call('adminSetAutomation', { key: 'fileRetention', enabled: false }, admin.token);
    assert.ok(r.result?.ok !== undefined || r.result, `admin call: ${r.status} ${r.message}`);
    const bad = await call('adminSetAutomation', { key: '__proto__', enabled: true }, admin.token);
    assert.strictEqual(bad.status, 'INVALID_ARGUMENT');
    const path = await call('adminModerateFeedback', { feedbackId: '../users/x', status: 'approved' }, admin.token);
    assert.strictEqual(path.status, 'INVALID_ARGUMENT');
  });

  test('a notice to everyone: sent, no outside links, withdrawn', async () => {
    const content = { en: { title: 'Thanks', text: 'New tools soon' } };
    const evil = await call('adminSendBroadcast', { mode: 'send', content, to: 'https://evil.test' }, admin.token);
    assert.strictEqual(evil.status, 'INVALID_ARGUMENT');
    const sent = await call('adminSendBroadcast', { mode: 'send', content }, admin.token);
    assert.ok(sent.result?.id, sent.message);
    const live = async () => JSON.stringify(await fsGet('app_notices/current')).includes(sent.result.id);
    assert.ok(await live());
    await call('adminSendBroadcast', { mode: 'withdraw', id: sent.result.id }, admin.token);
    assert.ok(!(await live()));
  });
});

describe('password reset does not reveal who has an account', () => {
  test('unknown and malformed addresses get the same answer, then a rate limit', async () => {
    const email = `nobody${Date.now()}@x.test`;
    const answers = [];
    for (let i = 0; i < 3; i += 1) answers.push(await call('sendPasswordResetEmailCustom', { email }));
    answers.forEach((r) => assert.deepStrictEqual(r.result, { success: true }));
    const fourth = await call('sendPasswordResetEmailCustom', { email: email.toUpperCase() });
    assert.strictEqual(fourth.status, 'RESOURCE_EXHAUSTED', 'case does not dodge the limit');
    assert.strictEqual((await call('sendPasswordResetEmailCustom', {})).status, 'INVALID_ARGUMENT');
  });
});

describe('calendar feed: a uid alone, or someone else\'s token, gets nothing', () => {
  test('wrong or borrowed tokens are refused', async () => {
    const r = await fetch(`${FN}/getCalendarToken`, { method: 'POST', headers: { Authorization: `Bearer ${mallory.token}`, 'Content-Type': 'application/json' }, body: '{}' });
    assert.strictEqual(r.status, 200, 'mallory gets her own token');
    const { url } = await r.json();
    const token = new URL(url).searchParams.get('token');
    assert.match(token, /^[0-9a-f]{64}$/);

    const feed = (uid, t) => fetch(`${FN}/userCalendar?uid=${encodeURIComponent(uid)}&token=${encodeURIComponent(t)}`);
    assert.strictEqual((await feed(mallory.uid, token)).status, 200);
    for (const [uid, t] of [[alice.uid, token], [alice.uid, '0'.repeat(64)], [alice.uid, ''], ['../users', token], [alice.uid, `${token}' OR '1'='1`]]) {
      const res = await feed(uid, t);
      assert.ok(res.status >= 400 && res.status < 500, `${uid} ${t.slice(0, 8)} → ${res.status}`);
      assert.doesNotMatch(await res.text(), /BEGIN:VEVENT/);
    }
  });
});

describe('unsubscribe links only work for their own person', () => {
  const sign = (uid) => signUid(uid, 'test-unsubscribe-secret');

  test('a forged, borrowed or empty signature is refused', async () => {
    const page = await fetch(`${FN}/unsubscribeAnnouncements?u=${mallory.uid}&s=${sign(mallory.uid)}`);
    assert.strictEqual(page.status, 200, 'a real link opens the confirm page');
    for (const q of [`u=${alice.uid}&s=${sign(mallory.uid)}`, `u=${alice.uid}&s=`, `u=${alice.uid}`, `u=${alice.uid}&s=${'a'.repeat(64)}`]) {
      const r = await fetch(`${FN}/unsubscribeAnnouncements?${q}`, { method: 'POST' });
      assert.strictEqual(r.status, 400, q);
    }
    const doc = await fsGet(`users/${alice.uid}`);
    assert.ok(!JSON.stringify(doc).includes('unsubscribed'), 'alice untouched');
  });

  test('the language parameter cannot inject markup', async () => {
    const r = await fetch(`${FN}/unsubscribeAnnouncements?u=x&s=y&l=${encodeURIComponent('"><script>alert(1)</script>')}`);
    assert.doesNotMatch(await r.text(), /<script>alert\(1\)/);
  });
});

describe('Stripe webhook only trusts Stripe', () => {
  test('no signature, a fake one, or a replayed body: refused and nothing written', async () => {
    const event = JSON.stringify({ id: 'evt_fake', type: 'customer.subscription.updated', data: { object: { metadata: { userId: mallory.uid }, status: 'active' } } });
    for (const sig of [undefined, 't=1,v1=deadbeef', `t=${Math.floor(Date.now() / 1000)},v1=${createHmac('sha256', 'guess').update('x').digest('hex')}`]) {
      const headers = { 'Content-Type': 'application/json' };
      if (sig) headers['stripe-signature'] = sig;
      const r = await fetch(`${FN}/stripeWebhook`, { method: 'POST', headers, body: event });
      assert.strictEqual(r.status, 400, `sig ${sig}`);
    }
    const doc = await fsGet(`users/${mallory.uid}`);
    assert.notStrictEqual(doc.fields?.subscription?.mapValue?.fields?.isPremium?.booleanValue, true);
  });
});

describe('CORS: other sites cannot call the HTTP functions from a browser', () => {
  test('a request from an unknown origin is stopped before the function runs', async () => {
    // (the emulator adds its own CORS headers, so the status is what proves it)
    for (const name of Object.keys(BEARER_ENDPOINTS)) {
      const r = await fetch(`${FN}/${name}`, {
        method: 'POST', headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json', Authorization: `Bearer ${mallory.token}` }, body: '{}',
      });
      assert.strictEqual(r.status, 403, `${name} from evil.example → ${r.status}`);
    }
    const ok = await fetch(`${FN}/createSubscription`, {
      method: 'OPTIONS', headers: { Origin: 'https://orary.app', 'Access-Control-Request-Method': 'POST' },
    });
    assert.strictEqual(ok.headers.get('access-control-allow-origin'), 'https://orary.app');
  });
});

describe('blog likes: public, but one per visitor and rate limited', () => {
  const slug = `test-post-${Date.now()}`;
  const like = (body) => fetch(`${FN}/blogLikes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const visitor = (n) => `visitor-0000-0000-${String(n).padStart(4, '0')}`;

  test('repeating a like or an unlike does not move the count', async () => {
    const counts = [];
    for (const [n, liked] of [[1, true], [1, true], [2, true], [1, false], [1, false], [3, false]]) {
      counts.push((await json(await like({ slug, visitorId: visitor(n), liked }))).count);
    }
    assert.deepStrictEqual(counts, [1, 1, 2, 1, 1, 1]);
    assert.strictEqual((await json(await fetch(`${FN}/blogLikes?slug=${slug}`))).count, 1);
  });

  test('bad input is refused, and a flood of fake visitors hits the limit', async () => {
    assert.strictEqual((await like({ slug: '../users/x', visitorId: visitor(1), liked: true })).status, 400);
    assert.strictEqual((await like({ slug, visitorId: visitor(1), liked: 999 })).status, 400);
    let last;
    for (let n = 10; n < 55; n += 1) last = await like({ slug, visitorId: visitor(n), liked: true });
    assert.strictEqual(last.status, 429);
  });
});

describe('support form: input limits hold', () => {
  test('oversized or wrong-typed fields are refused before anything is sent', async () => {
    const bad = [
      { subject: 'x', message: 'long enough message' },
      { subject: 'x'.repeat(121), message: 'long enough message' },
      { subject: 'Hello', message: 'x'.repeat(3001) },
      { subject: { $gt: '' }, message: 'long enough message' },
      { subject: 'Hello', message: ['a', 'b'] },
    ];
    for (const data of bad) {
      const r = await call('sendSupportRequest', data, alice.token);
      assert.ok(['INVALID_ARGUMENT', 'RESOURCE_EXHAUSTED'].includes(r.status), `${JSON.stringify(data).slice(0, 60)} → ${r.status}`);
    }
  });
});
