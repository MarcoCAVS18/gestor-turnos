// Timezone-sensitive: run with `npm run test:tz`. Before 2026-11 the week key
// came from toISOString(), so ahead of UTC every week was keyed (and labelled)
// from Sunday instead of Monday.
import { getLodgeDeadlineOutlook, calculateTotalVisaDays, getMondayOfWeek, getMonthlyBreakdown, getVisaDaysForWeek, estimateVisaDaysFromWeekTotals, projectVisaProgress, getFullWeekGap, getWorkVisaThresholds, buildVisaShareStats, getYear1TargetDays, isSecondVisaTransitionOpen, needsVisaRegistration, SECOND_VISA_RULES } from '../australia88Service';
import { toLocalDateKey } from '../../utils/time';

const works = [
  { id: 'farm', type: 'regular', australia88Eligible: true },
  { id: 'cafe', type: 'regular', australia88Eligible: false },
  { id: 'packing', type: 'regular', australia88Eligible: true },
];
const shift = (workId, date, startTime = '07:00', endTime = '15:00') => ({ workId, type: 'regular', startDate: date, date, startTime, endTime });

describe('week boundaries', () => {
  test('getMondayOfWeek returns the Monday of a Mon–Sun week', () => {
    // 2026-11-09 is a Monday, 2026-11-15 a Sunday.
    ['2026-11-09', '2026-11-11', '2026-11-15'].forEach((d) => {
      expect(toLocalDateKey(getMondayOfWeek(new Date(d + 'T00:00:00')))).toBe('2026-11-09');
    });
    expect(toLocalDateKey(getMondayOfWeek(new Date('2026-11-16T00:00:00')))).toBe('2026-11-16');
  });

  test('weekly breakdown is keyed and bounded Monday to Sunday', () => {
    const { weeklyBreakdown } = calculateTotalVisaDays([shift('farm', '2026-11-11')], works);
    expect(weeklyBreakdown).toHaveLength(1);
    const [week] = weeklyBreakdown;
    expect(week.weekKey).toBe('2026-11-09');
    expect(week.weekStart.getDay()).toBe(1);
    expect(toLocalDateKey(week.weekStart)).toBe('2026-11-09');
    expect(week.weekEnd.getDay()).toBe(0);
    expect(toLocalDateKey(week.weekEnd)).toBe('2026-11-15');
  });

  test('Sunday and the following Monday fall in different weeks', () => {
    const { weeklyBreakdown } = calculateTotalVisaDays([shift('farm', '2026-11-15'), shift('farm', '2026-11-16')], works);
    expect(weeklyBreakdown.map((w) => w.weekKey)).toEqual(['2026-11-09', '2026-11-16']);
  });

  test('a week starting on the 1st is attributed to that month', () => {
    // 2026-06-01 is a Monday.
    const { weeklyBreakdown } = calculateTotalVisaDays([shift('farm', '2026-06-03')], works);
    const [month] = getMonthlyBreakdown(weeklyBreakdown);
    expect(month.monthKey).toBe('2026-06');
  });
});

describe('what counts', () => {
  test('sums hours across all eligible jobs in the week and ignores the rest', () => {
    const shifts = [
      shift('farm', '2026-11-09'), shift('farm', '2026-11-10'),   // 16 h
      shift('packing', '2026-11-11'),                              // 8 h, second eligible employer
      shift('cafe', '2026-11-12'),                                 // not eligible
      { ...shift('farm', '2026-11-13'), type: 'delivery' },        // not a regular shift
    ];
    const { weeklyBreakdown } = calculateTotalVisaDays(shifts, works);
    expect(weeklyBreakdown).toHaveLength(1);
    expect(weeklyBreakdown[0].hours).toBe(24);
  });

  test('rostered shifts that have not been worked yet do not count', () => {
    const now = new Date('2026-11-11T12:00:00'); // Wednesday midday
    const shifts = [
      shift('farm', '2026-11-09'), shift('farm', '2026-11-10'), // worked: 16 h
      shift('farm', '2026-11-11'),                                // in progress at 12:00
      shift('farm', '2026-11-12'), shift('farm', '2026-11-13'), // rostered
      shift('farm', '2026-11-18'),                                // next week
    ];
    const { weeklyBreakdown, totalDays } = calculateTotalVisaDays(shifts, works, now);
    expect(weeklyBreakdown).toHaveLength(1);
    expect(weeklyBreakdown[0].hours).toBe(16);
    expect(totalDays).toBe(2.8); // two 8 h days, each one normal day = 1.4
  });

  test('no eligible job means no days', () => {
    const result = calculateTotalVisaDays([shift('cafe', '2026-11-09')], works);
    expect(result.totalDays).toBe(0);
    expect(result.weeklyBreakdown).toEqual([]);
  });
});

// Counting method (audit V88-1, Home Affairs "Specified work" pages checked
// 2026-12-14): each date counts at most one normal day, pro rata to the job's
// normal day; normal days become calendar days at 7 ÷ full-time days per week
// (1.4 with 5 days); a week never counts more than 7. Defaults 5 days / 7.6 h.
describe('getVisaDaysForWeek', () => {
  const week = (...hoursPerDay) => hoursPerDay.map((hours, i) => ({ date: `2026-11-${String(9 + i).padStart(2, '0')}`, hours }));

  test.each([
    ['5 x 8 h: full-time week', week(8, 8, 8, 8, 8), 7],
    ['6 x 7 h: capped at 7', week(7, 7, 7, 7, 7, 7), 7],
    ['5 x 7.6 h: exactly full-time', week(7.6, 7.6, 7.6, 7.6, 7.6), 7],
    ['4 x 9 h: four normal days, a long day is still one', week(9, 9, 9, 9), 5.6],
    ['1 x 7.5 h: about one normal day', week(7.5), 1.4],
    ['1 x 12 h: still one normal day', week(12), 1.4],
    ['3 x 4 h: pro rata', week(4, 4, 4), 2.2],
    ['5 x 6 h with the default 7.6 h day', week(6, 6, 6, 6, 6), 5.5],
    ['no hours', [], 0],
  ])('%s -> %p', (_label, entries, expected) => {
    expect(getVisaDaysForWeek(entries).visaDays).toBe(expected);
  });

  test('two employers on the same date add up, capped at one normal day', () => {
    const r = getVisaDaysForWeek([{ date: '2026-11-09', hours: 5 }, { date: '2026-11-09', hours: 5 }]);
    expect(r.visaDays).toBe(1.4);
    expect(r.daysWorked).toBe(1);
  });

  // The examples on the Home Affairs page
  test('Maria: 5 days of 6 h, normal for her role, is a full-time week', () => {
    const entries = week(6, 6, 6, 6, 6).map((e) => ({ ...e, standardDayHours: 6 }));
    expect(getVisaDaysForWeek(entries)).toMatchObject({ visaDays: 7, daysWorked: 5, isFullTime: true });
  });

  test('Luigi: three 12 h nursing shifts (full time is 3 days) is a full-time week', () => {
    const entries = week(12, 12, 12).map((e) => ({ ...e, fullTimeDays: 3, standardDayHours: 12 }));
    expect(getVisaDaysForWeek(entries)).toMatchObject({ visaDays: 7, isFullTime: true });
  });

  test('Kim: 2 days a week counts 2 of 5 full-time days', () => {
    expect(getVisaDaysForWeek(week(7.6, 7.6)).visaDays).toBe(2.8);
  });

  test('Karla: 5 days a fortnight counts half the calendar days (61 of 122)', () => {
    const a = getVisaDaysForWeek(week(7.6, 7.6, 7.6)).visaDays;
    const b = getVisaDaysForWeek(week(7.6, 7.6)).visaDays;
    expect(a + b).toBe(7); // half of a 14-day fortnight
  });
});

describe('calculateTotalVisaDays with job thresholds and paid hours', () => {
  test('uses the job thresholds and the hours function passed in', () => {
    const hospo = [{ id: 'bar', type: 'regular', australia88Eligible: true, australia88FullTimeDays: 5, australia88StandardDayHours: 6 }];
    const shifts = ['09', '10', '11', '12', '13'].map((d) => shift('bar', `2026-11-${d}`, '18:00', '00:00'));
    const raw = calculateTotalVisaDays(shifts, hospo, new Date('2026-12-01'));
    expect(raw.weeklyBreakdown[0].isFullTime).toBe(true); // 6 h = a normal day
    expect(raw.totalDays).toBe(7);
    // with a 30 min unpaid break they are 5.5 h paid
    const paid = calculateTotalVisaDays(shifts, hospo, new Date('2026-12-01'), () => 5.5);
    expect(paid.weeklyBreakdown[0].isFullTime).toBe(false);
    expect(paid.totalDays).toBe(6.4); // 5 x 5.5/6 x 1.4 = 6.42
  });

  test('jobs saved with full-time HOURS (before 2026-12) get the days derived', () => {
    expect(getWorkVisaThresholds({ australia88FullTimeHours: 36, australia88StandardDayHours: 12 })).toEqual({ fullTimeDays: 3, standardDayHours: 12 });
    expect(getWorkVisaThresholds({ australia88FullTimeHours: 38 })).toEqual({ fullTimeDays: 5, standardDayHours: 7.6 });
    expect(getWorkVisaThresholds({ australia88FullTimeDays: 4, australia88FullTimeHours: 36, australia88StandardDayHours: 12 }).fullTimeDays).toBe(4);
    expect(getWorkVisaThresholds({})).toEqual({ fullTimeDays: 5, standardDayHours: 7.6 });
  });
});

describe('estimateVisaDaysFromWeekTotals (public calculator)', () => {
  test.each([
    [5, 40, 7], [4, 36, 5.6], [1, 7.5, 1.4], [3, 12, 2.2], [5, 30, 5.5], [2, 15.2, 2.8], [0, 10, 0], [3, 0, 0],
  ])('%p days / %p h -> %p', (days, hours, expected) => {
    expect(estimateVisaDaysFromWeekTotals(days, hours)).toBe(expected);
  });
});

describe('finish line projection (F-1)', () => {
  // Wednesday 2026-11-18, midday: Mon 16 and Tue 17 are worked, Wed 18 07–15 is not over yet
  const now = new Date('2026-11-18T12:00:00');
  const project = (shifts, currentDays, extra = {}) =>
    projectVisaProgress({ shifts, works, currentDays, target: 88, now, ...extra });

  test('roster: exact date the target is reached, 1.4 per 8h shift', () => {
    const shifts = ['2026-11-16', '2026-11-17', '2026-11-19', '2026-11-20', '2026-11-23', '2026-11-24'].map((d) => shift('farm', d));
    const p = project(shifts, 85);
    expect(p.rosterFinishDate).toBe('2026-11-23'); // 85 + 2.8 = 87.8 this week, 89.2 on Monday
    expect(p.scheduledDays).toBe(5.6);
    expect(p.projectedDays).toBe(90.6);
    expect(p.lastScheduledDate).toBe('2026-11-24');
    expect(p.paceFinishDate).toBeNull();
  });

  test('roster: each scheduled day of a full-time week adds 1.4 until the week reaches 7', () => {
    const shifts = ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20'].map((d) => shift('farm', d));
    const p = project(shifts, 84);
    expect(p.rosterFinishDate).toBe('2026-11-20'); // 84 + 2.8 worked base; 85.4, 86.8, 88.2
    expect(p.scheduledDays).toBe(4.2);
  });

  test('pace: averages the last complete weeks (since the first one worked) when the roster falls short', () => {
    const shifts = ['2026-10-26', '2026-10-27', '2026-11-02', '2026-11-03', '2026-11-09', '2026-11-10'].map((d) => shift('farm', d));
    const p = project(shifts, 77);
    expect(p.rosterFinishDate).toBeNull();
    expect(p.paceWeeks).toBe(3);
    expect(p.paceDaysPerWeek).toBe(2.8);
    expect(p.paceFinishDate).toBe('2026-12-16'); // 11 days left at 2.8/week = 27.5 → 28 days from today
  });

  test('pace counts empty weeks as zero and ignores jobs that are not eligible', () => {
    const shifts = [shift('farm', '2026-10-26'), shift('cafe', '2026-11-02'), shift('cafe', '2026-11-09')];
    const p = project(shifts, 1);
    expect(p.paceWeeks).toBe(3);
    expect(p.paceDaysPerWeek).toBe(0.5); // 1.4 over 3 weeks
  });

  test('this week: what is missing to count as a full-time week, and whether there is time left', () => {
    const p = project([shift('farm', '2026-11-16'), shift('farm', '2026-11-17')], 10);
    expect(p.currentWeek).toMatchObject({ weekKey: '2026-11-16', visaDays: 2.8, daysMissing: 3, hoursMissing: 0, gain: 4.2, freeDaysLeft: 5, reachable: true });
  });

  test('this week: not reachable when there are fewer free days than missing ones', () => {
    const sunday = new Date('2026-11-22T09:00:00');
    const p = projectVisaProgress({ shifts: [shift('farm', '2026-11-16')], works, currentDays: 1, target: 88, now: sunday });
    expect(p.currentWeek.daysMissing).toBe(4);
    expect(p.currentWeek.reachable).toBe(false);
  });

  test('already complete; no eligible job gives null', () => {
    expect(project([], 90).complete).toBe(true);
    expect(projectVisaProgress({ shifts: [], works: [{ id: 'cafe', type: 'regular' }], now })).toBeNull();
  });

  test('Year 2 window ignores shifts before the cutover', () => {
    const shifts = [shift('farm', '2026-11-09'), shift('farm', '2026-11-19')];
    const p = project(shifts, 0, { sinceDate: '2026-11-16', target: 179 });
    expect(p.scheduledDays).toBe(1.4);
    expect(p.paceWeeks).toBe(0);
  });
});

describe('getFullWeekGap', () => {
  test('what is missing is measured in the normal days of the job with the most hours', () => {
    const gap = getFullWeekGap([
      { date: '2026-11-16', hours: 8, fullTimeDays: 4, standardDayHours: 8 },
      { date: '2026-11-17', hours: 8, fullTimeDays: 4, standardDayHours: 8 },
      { date: '2026-11-18', hours: 2 },
    ]);
    // 1.75 + 1.75 + 2/7.6 × 1.4 = 3.87 of 7 → 1.79 normal days of 4 still missing
    expect(gap.daysMissing).toBe(1);
    expect(gap.hoursMissing).toBe(6.3);
    expect(gap.gain).toBe(3.1);
  });

  test('a full-time week has nothing missing', () => {
    const days = ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20'].map((date) => ({ date, hours: 8 }));
    expect(getFullWeekGap(days)).toMatchObject({ isFullTime: true, daysMissing: 0, hoursMissing: 0, gain: 0 });
  });
});

describe('buildVisaShareStats (F-11)', () => {
  const wk = (weekStart, visaDays, hours, isFullTime = false) => ({ weekStart: new Date(weekStart + 'T00:00:00'), visaDays, hours, isFullTime });

  test('figures: weeks, full-time weeks, hours, best week, percent', () => {
    const s = buildVisaShareStats({
      days: 44, goal: 88, year: 1,
      weeklyBreakdown: [wk('2026-11-02', 7, 40, true), wk('2026-11-09', 3, 22.4), wk('2026-11-16', 7, 39.6, true), wk('2026-11-23', 0, 0)],
      projection: { rosterFinishDate: null, paceFinishDate: '2027-01-20', paceDaysPerWeek: 5.7 },
    });
    expect(s).toMatchObject({ days: 44, remaining: 44, percent: 50, weeksWorked: 3, fullTimeWeeks: 2, hours: 102, finishDate: '2027-01-20', finishIsEstimate: true, profile: 'fullTimer' });
    expect(s.bestWeek.visaDays).toBe(7);
  });

  test('profiles: finisher, starter, steady, hunter', () => {
    const base = { goal: 88, year: 1 };
    expect(buildVisaShareStats({ ...base, days: 90 }).profile).toBe('finisher');
    expect(buildVisaShareStats({ ...base, days: 10, weeklyBreakdown: [wk('2026-11-02', 4, 30)] }).profile).toBe('starter');
    expect(buildVisaShareStats({ ...base, days: 30, weeklyBreakdown: [wk('2026-11-02', 4, 30)], projection: { paceDaysPerWeek: 3.5 } }).profile).toBe('steady');
    expect(buildVisaShareStats({ ...base, days: 30, weeklyBreakdown: [wk('2026-11-02', 2, 15)], projection: { paceDaysPerWeek: 1.5 } }).profile).toBe('hunter');
  });

  test('days are capped at the goal and the roster date is not an estimate', () => {
    const s = buildVisaShareStats({ days: 95, goal: 88, year: 1, projection: { rosterFinishDate: '2026-12-01' } });
    expect(s).toMatchObject({ days: 88, remaining: 0, percent: 100, finishIsEstimate: false });
  });
});

describe('getYear1TargetDays (2nd visa: 88 → 120 days from 1 March 2027)', () => {
  test('the new rule is 120 days at any date', () => {
    expect(getYear1TargetDays(SECOND_VISA_RULES.NEW, '2026-12-14')).toBe(120);
    expect(getYear1TargetDays(SECOND_VISA_RULES.NEW, '2027-06-01')).toBe(120);
  });

  test('unset rule defaults to 120', () => {
    expect(getYear1TargetDays(undefined, '2026-12-14')).toBe(120);
  });

  test('the transition keeps 88 until 28 Feb 2027 inclusive', () => {
    expect(getYear1TargetDays(SECOND_VISA_RULES.TRANSITIONAL, '2026-12-14')).toBe(88);
    expect(getYear1TargetDays(SECOND_VISA_RULES.TRANSITIONAL, '2027-02-28')).toBe(88);
  });

  test('the transition closes on 1 March 2027', () => {
    expect(isSecondVisaTransitionOpen('2027-02-28')).toBe(true);
    expect(isSecondVisaTransitionOpen('2027-03-01')).toBe(false);
    expect(getYear1TargetDays(SECOND_VISA_RULES.TRANSITIONAL, '2027-03-01')).toBe(120);
  });

  test('registration is only skipped for a 2nd visa lodged under the open transition', () => {
    const rule = SECOND_VISA_RULES.TRANSITIONAL;
    expect(needsVisaRegistration({ rule }, '2027-02-28')).toBe(false);
    expect(needsVisaRegistration({ rule }, '2027-03-01')).toBe(true);
    expect(needsVisaRegistration({ rule: undefined }, '2026-12-28')).toBe(true);
    expect(needsVisaRegistration({ rule, year2Active: true }, '2026-12-28')).toBe(true);
  });
});

describe('lodging with 88 days by 28 Feb 2027', () => {
  const farm = [works[0]];
  const outlook = (currentDays, todayKey, { shifts = [], jobs = farm, ...extra } = {}) => {
    const now = new Date(`${todayKey}T20:00:00`);
    const projection = projectVisaProgress({ shifts, works: jobs, currentDays, target: 88, now });
    return getLodgeDeadlineOutlook(projection, { works: jobs, todayKey, ...extra });
  };

  test('on Monday 28 Dec 2026 nine full weeks fit: 25 days is the least you can have', () => {
    expect(outlook(25, '2026-12-28')).toEqual({ status: 'behind', maxDays: 88, neededPerWeek: 7 });
    expect(outlook(24.9, '2026-12-28')).toMatchObject({ status: 'outOfReach', maxDays: 87.9 });
  });

  test('days already counted this week leave less room in it', () => {
    // Mon–Fri worked: the week is full, 8 weeks left = 56
    const shifts = ['28', '29', '30', '31'].map((d) => shift('farm', `2026-12-${d}`)).concat(shift('farm', '2027-01-01'));
    expect(outlook(31.9, '2027-01-01', { shifts })).toMatchObject({ status: 'outOfReach', maxDays: 87.9 });
    expect(outlook(32, '2027-01-01', { shifts }).status).not.toBe('outOfReach');
  });

  test('the last days: a day adds 1.4, or more where full time is three days', () => {
    expect(outlook(86.6, '2027-02-28').status).toBe('behind');
    expect(outlook(86.5, '2027-02-28').status).toBe('outOfReach');
    const nurse = [{ ...works[0], australia88FullTimeDays: 3, australia88StandardDayHours: 12 }];
    expect(outlook(86, '2027-02-28', { jobs: nurse }).status).toBe('behind');
  });

  test('on time with the roster or at the current pace; behind when it lands later', () => {
    expect(outlook(87, '2027-02-20', { shifts: [shift('farm', '2027-02-28')] }).status).toBe('onTime');
    const week = (monday) => [0, 1, 2, 3, 4].map((i) => shift('farm', `2026-12-${monday + i}`));
    expect(outlook(60, '2026-12-28', { shifts: [...week(14), ...week(21)] })).toMatchObject({ status: 'onTime' });
    expect(outlook(60, '2026-12-28', { shifts: [shift('farm', '2026-12-21')] })).toMatchObject({ status: 'behind', neededPerWeek: 3.2 });
  });

  test('never ruled out while a job is unchecked; nothing once met or after the date', () => {
    expect(outlook(5, '2026-12-28', { daysMayBeMissing: true }).status).toBe('behind');
    expect(outlook(88, '2026-12-28')).toBeNull();
    expect(outlook(50, '2027-03-01')).toBeNull();
  });
});
