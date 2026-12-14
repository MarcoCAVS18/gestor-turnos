// Timezone-sensitive: run with `npm run test:tz`. Before 2026-11 the week key
// came from toISOString(), so ahead of UTC every week was keyed (and labelled)
// from Sunday instead of Monday.
import { calculateTotalVisaDays, getMondayOfWeek, getMonthlyBreakdown, getVisaDaysForWeek, estimateVisaDaysFromWeekTotals, projectVisaProgress, getFullWeekGap, buildVisaShareStats, getYear1TargetDays, isSecondVisaTransitionOpen, SECOND_VISA_RULES } from '../australia88Service';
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
    expect(totalDays).toBe(2); // two 8 h days, each capped at 1
  });

  test('no eligible job means no days', () => {
    const result = calculateTotalVisaDays([shift('cafe', '2026-11-09')], works);
    expect(result.totalDays).toBe(0);
    expect(result.weeklyBreakdown).toEqual([]);
  });
});

// Counting method (audit V88-1): full-time week = 7, otherwise each day worked
// counts at most once, pro rata to a standard day. Defaults 38 h / 7.6 h.
describe('getVisaDaysForWeek', () => {
  const week = (...hoursPerDay) => hoursPerDay.map((hours, i) => ({ date: `2026-11-${String(9 + i).padStart(2, '0')}`, hours }));

  test.each([
    ['5 x 8 h (40 h): full-time week', week(8, 8, 8, 8, 8), 7],
    ['6 x 7 h (42 h): full-time week', week(7, 7, 7, 7, 7, 7), 7],
    ['5 x 7.6 h (38 h): exactly full-time', week(7.6, 7.6, 7.6, 7.6, 7.6), 7],
    ['4 x 9 h (36 h): 4 days, a long day is still one day', week(9, 9, 9, 9), 4],
    ['1 x 7.5 h: about one day', week(7.5), 1],
    ['1 x 12 h: still one day', week(12), 1],
    ['3 x 4 h: pro rata', week(4, 4, 4), 1.6],
    ['5 x 6 h (30 h): 5 days but under full-time hours', week(6, 6, 6, 6, 6), 3.9],
    ['no hours', [], 0],
  ])('%s -> %p', (_label, entries, expected) => {
    expect(getVisaDaysForWeek(entries).visaDays).toBe(expected);
  });

  test('two employers on the same date add up, capped at one day', () => {
    const r = getVisaDaysForWeek([{ date: '2026-11-09', hours: 5 }, { date: '2026-11-09', hours: 5 }]);
    expect(r.visaDays).toBe(1);
    expect(r.daysWorked).toBe(1);
  });

  test('per-job thresholds: a 35 h full-time industry', () => {
    const entries = week(7, 7, 7, 7, 7).map((e) => ({ ...e, fullTimeWeeklyHours: 35, standardDayHours: 7 }));
    expect(getVisaDaysForWeek(entries)).toMatchObject({ visaDays: 7, daysWorked: 5, isFullTime: true });
  });
});

describe('calculateTotalVisaDays with job thresholds and paid hours', () => {
  test('uses the job thresholds and the hours function passed in', () => {
    const hospo = [{ id: 'bar', type: 'regular', australia88Eligible: true, australia88FullTimeHours: 30, australia88StandardDayHours: 6 }];
    const shifts = ['09', '10', '11', '12', '13'].map((d) => shift('bar', `2026-11-${d}`, '18:00', '24:00'.replace('24', '00')));
    // 6 h raw per shift; with a 30 min unpaid break they are 5.5 h paid
    const raw = calculateTotalVisaDays(shifts, hospo, new Date('2026-12-01'));
    expect(raw.weeklyBreakdown[0].isFullTime).toBe(true); // 30 h >= 30
    expect(raw.totalDays).toBe(7);
    const paid = calculateTotalVisaDays(shifts, hospo, new Date('2026-12-01'), () => 5.5);
    expect(paid.weeklyBreakdown[0].isFullTime).toBe(false); // 27.5 h < 30
    expect(paid.totalDays).toBe(4.6); // 5 x 5.5/6 = 4.58
  });
});

describe('estimateVisaDaysFromWeekTotals (public calculator)', () => {
  test.each([
    [5, 40, 7], [4, 36, 4], [1, 7.5, 1], [3, 12, 1.6], [5, 30, 3.9], [0, 10, 0], [3, 0, 0],
  ])('%p days / %p h -> %p', (days, hours, expected) => {
    expect(estimateVisaDaysFromWeekTotals(days, hours)).toBe(expected);
  });
});

describe('finish line projection (F-1)', () => {
  // Wednesday 2026-11-18, midday: Mon 16 and Tue 17 are worked, Wed 18 07–15 is not over yet
  const now = new Date('2026-11-18T12:00:00');
  const project = (shifts, currentDays, extra = {}) =>
    projectVisaProgress({ shifts, works, currentDays, target: 88, now, ...extra });

  test('roster: exact date the target is reached, one day per 8h shift', () => {
    const shifts = ['2026-11-16', '2026-11-17', '2026-11-19', '2026-11-20', '2026-11-23', '2026-11-24'].map((d) => shift('farm', d));
    const p = project(shifts, 85);
    expect(p.rosterFinishDate).toBe('2026-11-23');
    expect(p.scheduledDays).toBe(4);
    expect(p.projectedDays).toBe(89);
    expect(p.lastScheduledDate).toBe('2026-11-24');
    expect(p.paceFinishDate).toBeNull();
  });

  test('roster: a week turning full-time jumps to 7 on its 5th day', () => {
    const shifts = ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20'].map((d) => shift('farm', d));
    const p = project(shifts, 83);
    expect(p.rosterFinishDate).toBe('2026-11-20');
    expect(p.scheduledDays).toBe(5);
  });

  test('pace: averages the last complete weeks (since the first one worked) when the roster falls short', () => {
    const shifts = ['2026-10-26', '2026-10-27', '2026-11-02', '2026-11-03', '2026-11-09', '2026-11-10'].map((d) => shift('farm', d));
    const p = project(shifts, 80);
    expect(p.rosterFinishDate).toBeNull();
    expect(p.paceWeeks).toBe(3);
    expect(p.paceDaysPerWeek).toBe(2);
    expect(p.paceFinishDate).toBe('2026-12-16'); // 8 days left at 2/week = 4 weeks from today
  });

  test('pace counts empty weeks as zero and ignores jobs that are not eligible', () => {
    const shifts = [shift('farm', '2026-10-26'), shift('cafe', '2026-11-02'), shift('cafe', '2026-11-09')];
    const p = project(shifts, 1);
    expect(p.paceWeeks).toBe(3);
    expect(p.paceDaysPerWeek).toBe(0.3);
  });

  test('this week: what is missing to count as a full-time week, and whether there is time left', () => {
    const p = project([shift('farm', '2026-11-16'), shift('farm', '2026-11-17')], 10);
    expect(p.currentWeek).toMatchObject({ weekKey: '2026-11-16', visaDays: 2, daysMissing: 3, hoursMissing: 22, gain: 5, freeDaysLeft: 5, reachable: true });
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
    expect(p.scheduledDays).toBe(1);
    expect(p.paceWeeks).toBe(0);
  });
});

describe('getFullWeekGap', () => {
  test('hours missing are measured against the job with the most hours that week', () => {
    const gap = getFullWeekGap([
      { date: '2026-11-16', hours: 8, fullTimeWeeklyHours: 30 },
      { date: '2026-11-17', hours: 8, fullTimeWeeklyHours: 30 },
      { date: '2026-11-18', hours: 2 },
    ]);
    expect(gap.daysMissing).toBe(2);
    expect(gap.hoursMissing).toBe(Math.round((1 - (16 / 30 + 2 / 38)) * 30 * 10) / 10);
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
});
