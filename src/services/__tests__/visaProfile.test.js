import { getVisaProfile, isAustralianVisaCountry } from '../visaProfile';

const settings = { holidayCountry: 'AU', australia88Subclass: '417', australia88VisaYear: 1 };

test('the visa comes from the country, the subclass and the visa year', () => {
  expect(getVisaProfile(settings)).toEqual({ programId: 'AU-417', country: 'AU', stage: 1 });
  expect(getVisaProfile({ ...settings, australia88Subclass: '462', australia88VisaYear: 2 })).toEqual({ programId: 'AU-462', country: 'AU', stage: 2 });
});

test('a visa not chosen yet is not guessed', () => {
  expect(getVisaProfile({ ...settings, australia88Subclass: null })).toEqual({ programId: null, country: 'AU', stage: 1 });
});

test('no visa in other countries, even with an old Australian choice saved', () => {
  const none = { programId: null, country: null, stage: null };
  expect(getVisaProfile({ ...settings, holidayCountry: 'NZ' })).toEqual(none);
  expect(getVisaProfile({ ...settings, holidayCountry: null })).toEqual(none);
  expect(getVisaProfile()).toEqual(none);
});

test('the Australian tools show only in Australia', () => {
  expect(['AU', 'NZ', null, undefined].map(isAustralianVisaCountry)).toEqual([true, false, false, false]);
});
