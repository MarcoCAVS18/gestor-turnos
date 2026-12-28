// src/data/visas/au/programs.js
// Rules of the Australian Working Holiday Maker visas (417 and 462), as data.
// Single source of truth: never write these numbers anywhere else. The app
// reads them through services/australia88Service.js, which does the counting.
//
// `pending` lists what is not confirmed on an official page yet: the app must
// not state or calculate it. See the Australia sheet in the WHV audit.

// Specified work needed for a 2nd and 3rd visa, in calendar days. Official
// Home Affairs definitions; the same for both subclasses:
//   • 2nd visa (work done during the 1st): "three months" = 88 days until
//     28 Feb 2027; "four months" = 120 days from 1 March 2027 (Migration
//     Amendment (Ballots for Second and Third Working Holiday Maker
//     Applications and Other Measures) Regulations 2026, F2026L01609).
//     Transition: whoever completes 88 days AND lodges by 28 Feb 2027 is
//     assessed under the old rule. Work done before 1 March 2027 still counts
//     toward the 120.
//   • 3rd visa (work done during the 2nd): "six months" = 179 days, unchanged.
export const AU_NEXT_VISA = {
  second: { days: 120, transition: { days: 88, lodgeBy: '2027-02-28' } },
  third: { days: 179 },
  // Ballot for both. The 2026–27 program year closes on this day.
  registration: { deadline: '2027-06-30' },
  // A full-time week counts all 7 calendar days. Usual full-time week, which
  // each job can change: 5 days of 7.6 hours.
  fullTimeWeek: { countsAsDays: 7, days: 5, dayHours: 7.6 },
};

const shared = {
  country: 'AU',
  extension: null, // a new visa instead: see nextVisa
  nextVisa: AU_NEXT_VISA,
  verifiedOn: '2026-12-14',
  pending: ['durationMonths', 'weeklyHoursCap', 'bannedWork', 'studyLimitMonths'],
};

export const AU_PROGRAMS = [
  {
    ...shared,
    id: 'AU-417',
    subclass: '417',
    name: { en: 'Working Holiday (417)', es: 'Working Holiday (417)', fr: 'Working Holiday (417)' },
    sourceUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/specified-work',
  },
  {
    ...shared,
    id: 'AU-462',
    subclass: '462',
    name: { en: 'Work and Holiday (462)', es: 'Work and Holiday (462)', fr: 'Work and Holiday (462)' },
    sourceUrl: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-462/specified-462-work',
  },
];

export const SUBCLASSES = AU_PROGRAMS.map((p) => p.subclass);
