const test = require('node:test');
const assert = require('node:assert');
const m = require('../accountEmails');

const NAME = 'Ana <b>López</b>';
const BUILDERS = {
  verification: (language) => m.verificationEmail({ language, displayName: NAME, link: 'https://orary.app/verify?a=1&b=2' }),
  reset: (language) => m.passwordResetEmail({ language, email: 'ana@x.test', link: 'https://orary.app/reset?a=1' }),
  emailChange: (language) => m.emailChangeEmail({ language, displayName: NAME, oldEmail: 'old@x.test', newEmail: 'new@x.test' }),
  mfa: (language) => m.mfaEnabledEmail({ language, displayName: NAME }),
  premium: (language) => m.premiumWelcomeEmail({
    language, displayName: NAME, amountCents: 499, currency: 'aud', renewsAt: Date.UTC(2027, 0, 25), invoiceUrl: 'https://invoice.stripe.com/i/x',
  }),
};

test('every account email builds in every language with nothing left to fill', () => {
  Object.entries(BUILDERS).forEach(([name, build]) => {
    ['en', 'es', 'fr'].forEach((language) => {
      const { subject, html, lang } = build(language);
      assert.strictEqual(lang, language, name);
      assert.ok(subject && !/%[A-Z_]+%|undefined|null/.test(subject), `${name} ${language} subject`);
      assert.doesNotMatch(html, /%[A-Z_]+%|>undefined<|>null</, `${name} ${language}`);
      assert.match(html, /<html lang="(en|es|fr)"/, `${name} ${language}`);
    });
  });
});

test('names are escaped and only the first name is used', () => {
  const { html } = BUILDERS.verification('en');
  assert.doesNotMatch(html, /<b>López<\/b>/);
  assert.match(html, /Ana/);
  assert.ok(html.includes('https://orary.app/verify?a=1&amp;b=2'));
});

test('regional variants fall back to the base language, unknown ones to English', () => {
  assert.strictEqual(BUILDERS.mfa('es-AR').lang, 'es');
  assert.strictEqual(BUILDERS.mfa('fr-CA').lang, 'fr');
  assert.strictEqual(BUILDERS.mfa('de').lang, 'en');
  assert.strictEqual(BUILDERS.mfa(undefined).lang, 'en');
});

test('Spanish uses vos and French uses tu', () => {
  Object.entries(BUILDERS).forEach(([name, build]) => {
    assert.doesNotMatch(build('es').html, /\busted\b|\bpuede\b|\bhaga\b/i, name);
    assert.doesNotMatch(build('fr').html, /\bvous\b|\bvotre\b|\bvos\b/i, name);
  });
  assert.match(BUILDERS.premium('es').subject + BUILDERS.premium('es').html, /Ya tenés Premium/);
});

test('premium welcome shows what was paid and when it renews, and skips a zero amount', () => {
  const { html } = BUILDERS.premium('en');
  assert.match(html, /4\.99/);
  assert.match(html, /2027/);
  assert.ok(html.includes('https://invoice.stripe.com/i/x'));
  const free = m.premiumWelcomeEmail({ language: 'en', amountCents: 0 }).html;
  assert.doesNotMatch(free, /\$0/);
  assert.match(free, /https:\/\/orary\.app\/premium/);
});
