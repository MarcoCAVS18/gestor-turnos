const test = require('node:test');
const assert = require('node:assert');
const { adminDenial } = require('../adminGuard');

const NOW = 1_800_000_000;
const token = (over = {}) => ({ admin: true, auth_time: NOW - 60, firebase: { sign_in_provider: 'google.com' }, ...over });

test('a recent Google admin session is allowed', () => {
  assert.strictEqual(adminDenial(token(), { nowSeconds: NOW }), null);
});

test('no admin claim is refused', () => {
  assert.strictEqual(adminDenial(token({ admin: false }), { nowSeconds: NOW }).code, 'permission-denied');
  assert.strictEqual(adminDenial(undefined, { nowSeconds: NOW }).code, 'permission-denied');
});

test('an admin signed in with a password is refused in production', () => {
  const d = adminDenial(token({ firebase: { sign_in_provider: 'password' } }), { nowSeconds: NOW });
  assert.deepStrictEqual(d, { code: 'permission-denied', message: 'admin-google-required' });
});

test('the emulator accepts the seeded password admin', () => {
  assert.strictEqual(adminDenial(token({ firebase: { sign_in_provider: 'password' } }), { nowSeconds: NOW, emulator: true }), null);
});

test('a sign-in older than 30 minutes is refused', () => {
  assert.strictEqual(adminDenial(token({ auth_time: NOW - 31 * 60 }), { nowSeconds: NOW }).code, 'failed-precondition');
  assert.strictEqual(adminDenial(token({ auth_time: undefined }), { nowSeconds: NOW }).code, 'failed-precondition');
});
