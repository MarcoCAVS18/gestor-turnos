import { VISA_PROGRAMS, VISA_NOTICES, getVisaProgram, getProgramsByCountry } from '..';

// Rules every program answers: with a value, with null (confirmed: none), or
// in `pending` when no official page confirms it yet.
const RULES = ['durationMonths', 'weeklyHoursCap', 'bannedWork', 'studyLimitMonths', 'extension', 'nextVisa'];

test('every program says who it is, where its rules come from and when they were checked', () => {
  VISA_PROGRAMS.forEach((p) => {
    expect(p.id).toMatch(/^[A-Z]{2}-\w+$/);
    expect(p.id.startsWith(p.country)).toBe(true);
    ['en', 'es', 'fr'].forEach((lang) => expect(p.name[lang]).toBeTruthy());
    expect(p.sourceUrl).toMatch(/^https:\/\//);
    expect(p.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  expect(new Set(VISA_PROGRAMS.map((p) => p.id)).size).toBe(VISA_PROGRAMS.length);
});

test('each rule is either stated or pending, never both or missing', () => {
  VISA_PROGRAMS.forEach((p) => RULES.forEach((rule) => {
    expect([p.id, rule, p[rule] !== undefined]).toEqual([p.id, rule, !p.pending.includes(rule)]);
  }));
});

test('look up by id and by country', () => {
  expect(getVisaProgram('AU-417').subclass).toBe('417');
  expect(getVisaProgram('XX-1')).toBeNull();
  expect(getProgramsByCountry('AU').map((p) => p.id)).toEqual(['AU-417', 'AU-462']);
  expect(getProgramsByCountry('AR')).toEqual([]);
  expect(getProgramsByCountry(null)).toEqual([]);
  expect(typeof VISA_NOTICES.AU).toBe('function');
});
