const { test } = require('node:test');
const assert = require('node:assert');
const { validateBroadcast, addBroadcast, removeBroadcast, MAX_LIVE } = require('../broadcasts');

const en = { title: ' Thanks ', text: 'New tools soon' };

test('English is enough, trimmed, and unknown fields are dropped', () => {
  assert.deepStrictEqual(validateBroadcast({ content: { en: { ...en, html: '<b>' }, es: { title: '', text: '' } }, to: '/about#feedback', x: 1 }), {
    ok: true, broadcast: { title: { en: 'Thanks' }, text: { en: 'New tools soon' }, to: '/about#feedback' },
  });
});

test('missing English, half a language or too long is refused', () => {
  for (const content of [undefined, {}, { es: en }, { en, fr: { title: 'Merci' } }, { en: { ...en, title: 'a'.repeat(81) } }, { en: { ...en, text: 'a'.repeat(201) } }, { en: { title: 1, text: {} } }]) {
    assert.strictEqual(validateBroadcast({ content }).ok, false, JSON.stringify(content));
  }
});

test('it can only lead to known pages of the app', () => {
  for (const to of ['https://evil.test', '//evil.test', 'javascript:alert(1)', '/admin', {}]) {
    assert.strictEqual(validateBroadcast({ content: { en }, to }).ok, false, String(to));
  }
});

test('only the latest stay live, and one can be withdrawn', () => {
  let items;
  for (const id of ['a', 'b', 'c', 'd']) items = addBroadcast(items, { id });
  assert.deepStrictEqual(items.map((i) => i.id), ['d', 'c', 'b']);
  assert.strictEqual(items.length, MAX_LIVE);
  assert.deepStrictEqual(removeBroadcast(items, 'c').map((i) => i.id), ['d', 'b']);
  assert.deepStrictEqual(removeBroadcast(undefined, 'c'), []);
});
