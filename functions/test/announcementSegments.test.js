const test = require('node:test');
const assert = require('node:assert');
const { validateSegment, matchesSegment, audienceCounts } = require('../announcementSegments');

const NOW = Date.UTC(2026, 11, 19);
const DAY = 86400000;
const user = (over = {}) => ({ shiftCount: 0, lastShiftAt: null, signupAt: NOW - 100 * DAY, hasVisaJob: false, country: null, language: null, ...over });

const never = user();
const lapsed = user({ shiftCount: 12, lastShiftAt: NOW - 45 * DAY, country: 'AU', language: 'es' });
const active = user({ shiftCount: 40, lastShiftAt: NOW - 2 * DAY, hasVisaJob: true, country: 'AU', language: 'en' });
const fresh = user({ signupAt: NOW - 3 * DAY, country: 'SE' });
const seg = (s) => validateSegment(s).segment;

test('audiences pick the right users', () => {
  const pick = (audience) => [never, lapsed, active, fresh].filter((u) => matchesSegment(u, seg({ audience }), NOW));
  assert.deepStrictEqual(pick('all').length, 4);
  assert.deepStrictEqual(pick('noShift'), [never, fresh]);
  assert.deepStrictEqual(pick('lapsed'), [lapsed]);
  assert.deepStrictEqual(pick('active'), [active]);
  assert.deepStrictEqual(pick('visa'), [active]);
  assert.deepStrictEqual(pick('new'), [fresh]);
});

test('country and language narrow the audience, "unset" included', () => {
  assert.ok(matchesSegment(lapsed, seg({ audience: 'all', countries: ['AU'], languages: ['es'] }), NOW));
  assert.ok(!matchesSegment(active, seg({ audience: 'all', countries: ['AU'], languages: ['es'] }), NOW));
  assert.ok(matchesSegment(never, seg({ audience: 'all', countries: ['unset'] }), NOW));
  assert.ok(!matchesSegment(fresh, seg({ audience: 'all', countries: ['unset'] }), NOW));
});

test('counts every audience with the same filters', () => {
  const counts = audienceCounts([never, lapsed, active, fresh], seg({ countries: ['AU'] }), NOW);
  assert.deepStrictEqual(counts, { all: 2, noShift: 0, lapsed: 1, active: 1, visa: 1, new: 0 });
});

test('rejects what the client should not be able to send', () => {
  assert.strictEqual(validateSegment({ audience: 'everyone' }).ok, false);
  assert.strictEqual(validateSegment({ countries: ['au'] }).ok, false);
  assert.strictEqual(validateSegment({ languages: ['ES'] }).ok, false);
  assert.deepStrictEqual(validateSegment(undefined).segment, { audience: 'all', countries: [], languages: [] });
});
