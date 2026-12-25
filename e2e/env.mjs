// e2e/env.mjs — shared settings for the e2e tester. Same emulator ports and
// demo project as the rules and security tests (firebase.rules-test.json),
// so it never touches the dev emulators or production.

export const PROJECT = 'demo-orary-rules';
export const PORTS = { auth: 19099, firestore: 18080, functions: 15001, storage: 19199, web: 3001 };
export const BASE_URL = `http://localhost:${PORTS.web}`;

export const USERS = {
  free: { uid: 'e2eFree', email: 'free@e2e.test', password: 'test1234', name: 'Ana Free', language: 'es' },
  premium: { uid: 'e2ePremium', email: 'premium@e2e.test', password: 'test1234', name: 'Pablo Premium', language: 'es', premium: true },
  attacker: { uid: 'e2eAttacker', email: 'attacker@e2e.test', password: 'test1234', name: 'Mallory', language: 'en' },
};

// Each one sets window.__xss if it ever runs. The dev server has no CSP, so
// these test that React and our own code escape, not that the CSP saves us.
export const PAYLOADS = [
  '<img src=x onerror="window.__xss=(window.__xss||0)+1">',
  '"><svg onload="window.__xss=(window.__xss||0)+1">',
  "'><script>window.__xss=(window.__xss||0)+1</script>",
  '<a href="javascript:window.__xss=1">x</a>',
  '{{constructor.constructor("window.__xss=1")()}}',
];

export const SHARE_TOKEN = 'e2e0share0token0000000000000000000000000000000000000000000000000';
