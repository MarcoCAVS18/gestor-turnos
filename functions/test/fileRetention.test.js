const { describe, it } = require('node:test');
const assert = require('node:assert');
const { RETENTION, DAY, isPremiumValid, premiumEndedAt, decide, buildRetentionEmail } = require('../fileRetention');
const { loadTemplate, fillTemplate } = require('../emailService');

const NOW = Date.UTC(2027, 5, 1, 3); // 1 Jun 2027
const ago = (days) => NOW - days * DAY;
const later = (days) => NOW + days * DAY;

describe('isPremiumValid / premiumEndedAt', () => {
  it('follows the same test as storage.rules', () => {
    assert.strictEqual(isPremiumValid({ isPremium: true, status: 'active', expiryDate: later(10) }, NOW), true);
    assert.strictEqual(isPremiumValid({ isPremium: true, status: 'active', expiryDate: null }, NOW), true); // manual grant
    assert.strictEqual(isPremiumValid({ isPremium: true, status: 'cancelling', expiryDate: later(1) }, NOW), true);
    assert.strictEqual(isPremiumValid({ isPremium: true, status: 'trialing', trialEnd: ago(1) }, NOW), false);
    assert.strictEqual(isPremiumValid({ isPremium: true, status: 'active', expiryDate: ago(1) }, NOW), false);
    assert.strictEqual(isPremiumValid({ isPremium: true, status: 'incomplete' }, NOW), false);
    assert.strictEqual(isPremiumValid({ isPremium: false, status: 'cancelled' }, NOW), false);
    assert.strictEqual(isPremiumValid(null, NOW), false);
  });

  it('dates the end from expiryDate, else from the first day it was seen lapsed', () => {
    assert.strictEqual(premiumEndedAt({ isPremium: true, status: 'active', expiryDate: later(5) }, NOW), null);
    assert.strictEqual(premiumEndedAt({ isPremium: true, status: 'active', expiryDate: ago(40) }, NOW), ago(40));
    assert.strictEqual(premiumEndedAt({ isPremium: true, status: 'trialing', trialEnd: ago(3) }, NOW), ago(3));
    assert.strictEqual(premiumEndedAt({ isPremium: false, status: 'cancelled' }, NOW), NOW);
    assert.strictEqual(premiumEndedAt({ isPremium: false, status: 'cancelled' }, NOW, ago(100)), ago(100));
    // Firestore Timestamps work too
    assert.strictEqual(premiumEndedAt({ isPremium: true, status: 'active', expiryDate: { toMillis: () => ago(2) } }, NOW), ago(2));
  });
});

describe('decide', () => {
  const active = { lastActiveAt: ago(10), premiumEndedAt: null, state: null, now: NOW };

  it('leaves active Premium users alone', () => {
    assert.deepStrictEqual(decide(active), { action: 'none' });
    assert.deepStrictEqual(decide({ ...active, lastActiveAt: ago(RETENTION.inactiveDays - 1) }), { action: 'none' });
    assert.deepStrictEqual(decide({ ...active, premiumEndedAt: ago(RETENTION.premiumLapsedDays - 1) }), { action: 'none' });
  });

  it('warns after 6 months away, with 30 days to come back', () => {
    const d = decide({ ...active, lastActiveAt: ago(RETENTION.inactiveDays) });
    assert.deepStrictEqual(d, { action: 'warn', reason: 'inactive', deleteAt: later(RETENTION.noticeDays) });
  });

  it('warns 90 days after Premium ended, even if they still use the app', () => {
    const d = decide({ ...active, premiumEndedAt: ago(RETENTION.premiumLapsedDays) });
    assert.strictEqual(d.action, 'warn');
    assert.strictEqual(d.reason, 'premium');
  });

  it('says "premium" when both apply: opening the app would not keep the files', () => {
    const d = decide({ ...active, lastActiveAt: ago(300), premiumEndedAt: ago(200) });
    assert.strictEqual(d.reason, 'premium');
  });

  it('reminds 7 days before, once, then deletes on the date', () => {
    const warned = { reason: 'inactive', warnedAt: ago(20), deleteAt: later(10) };
    const away = { ...active, lastActiveAt: ago(250) };
    assert.deepStrictEqual(decide({ ...away, state: warned }), { action: 'none' });
    const soon = { ...warned, deleteAt: later(7) };
    assert.deepStrictEqual(decide({ ...away, state: soon }), { action: 'remind', reason: 'inactive', deleteAt: later(7) });
    assert.deepStrictEqual(decide({ ...away, state: { ...soon, remindedAt: ago(1) } }), { action: 'none' });
    assert.deepStrictEqual(decide({ ...away, state: { ...warned, deleteAt: NOW, remindedAt: ago(7) } }), { action: 'delete', reason: 'inactive' });
  });

  it('cancels when they come back or renew before the date', () => {
    const warned = { reason: 'inactive', warnedAt: ago(20), deleteAt: later(10) };
    assert.deepStrictEqual(decide({ ...active, lastActiveAt: ago(0), state: warned }), { action: 'cancel' });
    const lapsed = { reason: 'premium', warnedAt: ago(20), deleteAt: later(10) };
    assert.deepStrictEqual(decide({ ...active, premiumEndedAt: null, state: lapsed }), { action: 'cancel' });
  });

  it('never deletes without a first email: a missing warnedAt starts the notice', () => {
    const d = decide({ ...active, lastActiveAt: ago(400), state: { reason: 'inactive', deleteAt: ago(5) } });
    assert.strictEqual(d.action, 'warn');
    assert.strictEqual(d.deleteAt, later(RETENTION.noticeDays));
  });

  it('starts a new notice when the reason changes (came back, but Premium is over)', () => {
    const warned = { reason: 'inactive', warnedAt: ago(25), deleteAt: later(5) };
    const d = decide({ ...active, lastActiveAt: ago(0), premiumEndedAt: ago(120), state: warned });
    assert.deepStrictEqual(d, { action: 'warn', reason: 'premium', deleteAt: later(RETENTION.noticeDays) });
  });
});

describe('buildRetentionEmail', () => {
  const template = loadTemplate('file-retention.html');
  const build = (over) => buildRetentionEmail({
    template, fill: fillTemplate, kind: 'warn', reason: 'inactive', deleteAt: Date.UTC(2027, 6, 1), fileCount: 3,
    language: 'es-AR', displayName: 'Ana López', ...over,
  });

  it('writes in the app language, with the date, the count and the link', () => {
    const { subject, html, lang } = build();
    assert.strictEqual(lang, 'es');
    assert.match(subject, /1 de julio de 2027/);
    assert.match(html, /Hola Ana,/);
    assert.match(html, /\(3\)/);
    assert.match(html, /https:\/\/orary\.app\/statistics\/payslips\/calculations/);
    assert.doesNotMatch(html, /%[A-Z_]+%/); // every placeholder filled
  });

  it('has its own words for lapsed Premium and for the reminder', () => {
    assert.match(build({ reason: 'premium' }).html, /renová Premium/);
    assert.match(build({ kind: 'remind' }).subject, /^Recordatorio/);
  });

  it('falls back to English, and French uses tu', () => {
    assert.strictEqual(build({ language: 'de' }).lang, 'en');
    assert.match(build({ language: 'en' }).subject, /July 2027/);
    const fr = build({ language: 'fr' }).html;
    assert.match(fr, /Tu veux les garder/);
    assert.doesNotMatch(fr, /\bvous\b/i);
  });

  it('escapes the name', () => {
    assert.doesNotMatch(build({ displayName: '<script>x' }).html, /<script>x/);
  });
});
