// functions/announcementSegments.js
// Who an announcement goes to. Pure: index.js gathers each user's facts,
// this decides. The client only sends the chosen segment; it can't widen it.
//
// segment = {
//   audience:  'all' | 'noShift' | 'lapsed' | 'active' | 'visa' | 'new',
//   countries: ['AU', 'unset', …]   optional, holidays country (empty = any)
//   languages: ['es', 'unset', …]   optional, app language (empty = any)
// }

const DAY = 24 * 60 * 60 * 1000;
const ACTIVE_DAYS = 30;
const NEW_DAYS = 14;

const AUDIENCES = {
  all: () => true,
  // Signed up but never logged a shift: the activation gap.
  noShift: (f) => f.shiftCount === 0,
  // Logged shifts before, none in the last 30 days.
  lapsed: (f, now) => f.shiftCount > 0 && (f.lastShiftAt === null || now - f.lastShiftAt > ACTIVE_DAYS * DAY),
  // Logged at least one shift in the last 30 days.
  active: (f, now) => f.lastShiftAt !== null && now - f.lastShiftAt <= ACTIVE_DAYS * DAY,
  // Has a job marked as eligible for the visa days.
  visa: (f) => f.hasVisaJob,
  // Signed up in the last 14 days.
  new: (f, now) => f.signupAt !== null && now - f.signupAt <= NEW_DAYS * DAY,
};

const CODE = /^([A-Z]{2}|unset)$/;
const LANG = /^([a-z]{2}|unset)$/;

/** Validates what the client sent. → { ok, segment } | { ok: false, error } */
function validateSegment(raw) {
  const s = raw || {};
  const audience = s.audience || 'all';
  if (!Object.prototype.hasOwnProperty.call(AUDIENCES, audience)) return { ok: false, error: 'Unknown audience.' };
  const list = (v) => (Array.isArray(v) ? [...new Set(v.map(String))] : []);
  const countries = list(s.countries);
  const languages = list(s.languages);
  if (countries.length > 50 || countries.some((c) => !CODE.test(c))) return { ok: false, error: 'Invalid countries.' };
  if (languages.length > 10 || languages.some((l) => !LANG.test(l))) return { ok: false, error: 'Invalid languages.' };
  return { ok: true, segment: { audience, countries, languages } };
}

/**
 * @param {object} f  { shiftCount, lastShiftAt, signupAt, hasVisaJob, country, language }
 *                    (timestamps in ms or null; country 'AU'/null; language 'es'/null)
 */
function matchesSegment(f, segment, now = Date.now()) {
  if (!AUDIENCES[segment.audience](f, now)) return false;
  if (segment.countries.length && !segment.countries.includes(f.country || 'unset')) return false;
  if (segment.languages.length && !segment.languages.includes(f.language || 'unset')) return false;
  return true;
}

/** How many users each audience would reach with the same country/language filters. */
function audienceCounts(facts, segment, now = Date.now()) {
  return Object.fromEntries(Object.keys(AUDIENCES).map((audience) => [
    audience,
    facts.filter((f) => matchesSegment(f, { ...segment, audience }, now)).length,
  ]));
}

module.exports = { AUDIENCES: Object.keys(AUDIENCES), validateSegment, matchesSegment, audienceCounts, ACTIVE_DAYS, NEW_DAYS };
