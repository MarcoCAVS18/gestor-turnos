const { test } = require('node:test');
const assert = require('node:assert');
const { isValidSlug, parseLike, clientIp } = require('../blogLikes');

const visitorId = '3f0c1f7e-1111-4222-8333-444455556666';

test('slugs: only lowercase words joined by dashes', () => {
  assert.ok(isValidSlug('claim-super-dasp-working-holiday'));
  for (const bad of ['', '../users', 'a/b', 'A-b', '-a', 'a'.repeat(91), null, {}]) assert.ok(!isValidSlug(bad), String(bad));
});

test('a like needs a slug, a visitor id and a boolean', () => {
  assert.deepStrictEqual(parseLike({ slug: 'x-y', visitorId, liked: true, extra: 1 }), { slug: 'x-y', visitorId, liked: true });
  for (const bad of [undefined, {}, { slug: 'x-y', visitorId, liked: 'yes' }, { slug: 'x-y', visitorId: 'a/b', liked: true }]) {
    assert.strictEqual(parseLike(bad), null);
  }
});

test('the IP ignores forged x-forwarded-for entries', () => {
  assert.strictEqual(clientIp({ headers: { 'x-forwarded-for': '1.1.1.1, 9.9.9.9' } }), '9.9.9.9');
  assert.strictEqual(clientIp({ headers: { 'x-appengine-user-ip': '8.8.8.8', 'x-forwarded-for': '1.1.1.1' } }), '8.8.8.8');
});
