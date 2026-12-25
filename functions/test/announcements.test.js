const test = require('node:test');
const assert = require('node:assert');
const a = require('../announcements');
const accountEmails = require('../accountEmails');
const { buildRetentionEmail } = require('../fileRetention');

const SECRET = 'test-secret';
const en = { subject: 'Big news', title: 'Second visa: 120 days', body: 'Line one\n\n**Bold** <b>x</b>', ctaLabel: 'Read the guide', ctaUrl: 'https://orary.app/blog/working-holiday-visa-ballot-second-third-year' };

test('validateContent requires English and fills the rest from it', () => {
  assert.strictEqual(a.validateContent({}).ok, false);
  const r = a.validateContent({ en });
  assert.ok(r.ok);
  assert.deepStrictEqual(Object.keys(r.content), ['en']);
});

test('validateContent rejects links outside orary.app and half-filled languages', () => {
  assert.strictEqual(a.validateContent({ en: { ...en, ctaUrl: 'https://evil.example/x' } }).ok, false);
  assert.strictEqual(a.validateContent({ en: { ...en, ctaUrl: 'http://orary.app/x' } }).ok, false);
  assert.strictEqual(a.validateContent({ en: { ...en, ctaUrl: '' } }).ok, false); // label without link
  assert.strictEqual(a.validateContent({ en, es: { subject: 'Hola' } }).ok, false);
  assert.strictEqual(a.validateContent({ en: { ...en, body: 'x'.repeat(4001) } }).ok, false);
});

test('unsubscribe signature verifies only the matching uid', () => {
  const sig = a.signUid('user1', SECRET);
  assert.ok(a.verifyUid('user1', sig, SECRET));
  assert.ok(!a.verifyUid('user2', sig, SECRET));
  assert.ok(!a.verifyUid('user1', sig, 'other'));
  assert.ok(!a.verifyUid('user1', 'short', SECRET));
  assert.ok(!a.verifyUid('user1', sig, undefined));
});

test('buildAnnouncement picks the user language, falls back to English and escapes', () => {
  const { content } = a.validateContent({ en, es: { ...en, subject: 'Novedad', ctaUrl: 'https://orary.app/es/blog/x' } });
  const unsubscribe = a.unsubscribeUrl('user1', SECRET, 'es');
  const es = a.buildAnnouncement({ content, language: 'es-AR', displayName: 'Marco P', unsubscribe });
  assert.strictEqual(es.lang, 'es');
  assert.strictEqual(es.subject, 'Novedad');
  assert.match(es.html, /Hola Marco,/);
  assert.match(es.html, /Darme de baja/);
  assert.match(es.html, /<strong[^>]*>Bold<\/strong>/);
  assert.match(es.html, /&lt;b&gt;x&lt;\/b&gt;/);
  assert.ok(es.html.includes('https://orary.app/unsubscribe?u=user1&amp;s='));
  assert.ok(!/%[A-Z_]+%/.test(es.html), 'no placeholder left');
  const fr = a.buildAnnouncement({ content, language: 'fr', unsubscribe });
  assert.strictEqual(fr.lang, 'en');
  assert.match(fr.html, /Hi,/);
});

test('unsubscribePage confirm state posts a form', () => {
  assert.match(a.unsubscribePage('es', 'confirm'), /<form method="POST"/);
  assert.match(a.unsubscribePage('fr', 'done'), /désabonné/);
  assert.doesNotMatch(a.unsubscribePage('en', 'error'), /<form/);
});

test('every email and the unsubscribe page carry the brand footer', () => {
  const { content } = a.validateContent({ en });
  const emails = {
    announcement: a.buildAnnouncement({ content, language: 'en', unsubscribe: a.unsubscribeUrl('u', SECRET, 'en') }).html,
    retention: buildRetentionEmail({ kind: 'warn', reason: 'inactive', deleteAt: Date.UTC(2027, 6, 1), fileCount: 1, language: 'en' }).html,
    verification: accountEmails.verificationEmail({ link: 'https://orary.app/x', language: 'en' }).html,
  };
  Object.entries(emails).forEach(([name, html]) => {
    assert.match(html, /Strömstad, Sweden/, name);
    assert.match(html, /mailto:support@orary\.app/, name);
    assert.doesNotMatch(html, /Orary Inc|Nelson|%[A-Z_]+%/, name);
  });
  assert.match(a.unsubscribePage('en', 'done'), /Strömstad, Sweden/);
});
