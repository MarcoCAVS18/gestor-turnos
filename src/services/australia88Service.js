// src/services/australia88Service.js
// Pure calculation logic for the Australian Working Holiday Visa tracker
// (specified work for a 2nd and 3rd visa; still called "88 days" in the code).
// No React dependencies — safe to import anywhere.

import { calculateShiftHours } from '../utils/time';
import { createSafeDate, toLocalDateKey, addDaysToDateKey } from '../utils/time';
import { isShiftCompleted } from '../utils/shiftUtils';

// Official Home Affairs definitions of specified work, in calendar days:
//   • 2nd WHM visa (work done during the 1st): "three months" = 88 days until
//     28 Feb 2027; "four months" = 120 days from 1 March 2027 (Migration
//     Amendment (Ballots for Second and Third Working Holiday Maker
//     Applications and Other Measures) Regulations 2026, F2026L01609).
//     Transition: whoever completes 88 days AND lodges by 28 Feb 2027 is
//     assessed under the old rule. Work done before 1 March 2027 still counts
//     toward the 120.
//   • 3rd visa (work done during the 2nd): "six months" = 179 days, unchanged.
// The counting method itself (full-time weeks = 7 days, etc.) is unchanged.
// Single source of truth — never hardcode these numbers elsewhere; read the
// active Year 1 goal through getYear1TargetDays (the app: useAustralia88).
export const SECOND_VISA_DAYS_LEGACY = 88;
export const SECOND_VISA_DAYS = 120;
export const SECOND_VISA_TRANSITION_DEADLINE = '2027-02-28';
export const YEAR2_TARGET_DAYS = 179;

// User choice in Settings: apply under the old 88-day rule (only possible
// while the transition is open) or work toward the new 120 days (default).
export const SECOND_VISA_RULES = { NEW: 'new', TRANSITIONAL: 'transitional' };

/** Is the 88-day transition still open on this date ("YYYY-MM-DD")? */
export const isSecondVisaTransitionOpen = (todayKey = toLocalDateKey(new Date())) =>
  todayKey <= SECOND_VISA_TRANSITION_DEADLINE;

/**
 * Days needed for a 2nd visa (the Year 1 goal). 88 only when the user said
 * they'll lodge under the transition and it is still open; 120 otherwise.
 */
export const getYear1TargetDays = (rule, todayKey = toLocalDateKey(new Date())) =>
  rule === SECOND_VISA_RULES.TRANSITIONAL && isSecondVisaTransitionOpen(todayKey)
    ? SECOND_VISA_DAYS_LEGACY
    : SECOND_VISA_DAYS;

// ── How visa days are counted ────────────────────────────────────────────────
// Home Affairs asks for "the same number of normal work days or shifts as a
// full-time employee in that role and industry would normally work" in the
// 88/120 (or 179) calendar-day period. In practice:
//   • A full-time week (5+ days and the industry's full-time hours) counts all
//     7 calendar days, weekend included.
//   • Otherwise only days actually worked count, and one calendar day never
//     counts as more than one day, however long it was.
//   • Part-time days count pro rata: half a standard day is half a day.
// Until 2026-11 Orary used an hours→days table that ignored the number of
// days worked (one 7.5 h shift = 2 days, four 9 h shifts = 7 days). It
// overcounted and was replaced by the method below (audit item V88-1).
// Thresholds are per job (industries differ) with these defaults.
export const DEFAULT_FULL_TIME_WEEKLY_HOURS = 38;
export const DEFAULT_STANDARD_DAY_HOURS = 7.6;
export const FULL_TIME_MIN_DAYS = 5;
export const FULL_TIME_WEEK_VISA_DAYS = 7;

/** Rounds a day count to one decimal, the precision shown in the UI. */
export const roundVisaDays = (n) => Math.round((Number(n) || 0) * 10) / 10;

/** Per-job thresholds, falling back to the defaults for missing/invalid values. */
export const getWorkVisaThresholds = (work) => {
  const ft = Number(work?.australia88FullTimeHours);
  const day = Number(work?.australia88StandardDayHours);
  return {
    fullTimeWeeklyHours: ft > 0 ? ft : DEFAULT_FULL_TIME_WEEKLY_HOURS,
    standardDayHours: day > 0 ? day : DEFAULT_STANDARD_DAY_HOURS,
  };
};

/**
 * Visa days earned in one Monday–Sunday week.
 *
 * @param {Array<{ date: string, hours: number, fullTimeWeeklyHours?: number, standardDayHours?: number }>} entries
 *   One entry per shift (several shifts or employers on the same date are fine).
 * @returns {{ visaDays: number, daysWorked: number, isFullTime: boolean, fullTimeFraction: number }}
 *   fullTimeFraction: share of a full-time week worked (1 = the threshold).
 */
export const getVisaDaysForWeek = (entries = []) => {
  const dayFraction = new Map(); // date -> sum of hours / standard day
  let fullTimeFraction = 0;      // sum of hours / full-time week

  entries.forEach(({ date, hours, fullTimeWeeklyHours = DEFAULT_FULL_TIME_WEEKLY_HOURS, standardDayHours = DEFAULT_STANDARD_DAY_HOURS }) => {
    if (!date || !(hours > 0)) return;
    dayFraction.set(date, (dayFraction.get(date) || 0) + hours / standardDayHours);
    fullTimeFraction += hours / fullTimeWeeklyHours;
  });

  const daysWorked = dayFraction.size;
  if (daysWorked >= FULL_TIME_MIN_DAYS && fullTimeFraction >= 1 - 1e-9) {
    return { visaDays: FULL_TIME_WEEK_VISA_DAYS, daysWorked, isFullTime: true, fullTimeFraction };
  }

  let visaDays = 0;
  dayFraction.forEach((fraction) => { visaDays += Math.min(1, fraction); });
  return { visaDays: roundVisaDays(visaDays), daysWorked, isFullTime: false, fullTimeFraction };
};

/**
 * Estimate for a week known only by totals (the public calculator), assuming
 * the hours are spread evenly over the days worked.
 * @param {number} daysWorked
 * @param {number} hours
 */
export const estimateVisaDaysFromWeekTotals = (daysWorked, hours, {
  fullTimeWeeklyHours = DEFAULT_FULL_TIME_WEEKLY_HOURS,
  standardDayHours = DEFAULT_STANDARD_DAY_HOURS,
} = {}) => {
  const days = Math.min(7, Math.max(0, Math.floor(Number(daysWorked) || 0)));
  const h = Math.max(0, Number(hours) || 0);
  if (days === 0 || h === 0) return 0;
  if (days >= FULL_TIME_MIN_DAYS && h >= fullTimeWeeklyHours) return FULL_TIME_WEEK_VISA_DAYS;
  return roundVisaDays(Math.min(days, h / standardDayHours));
};

/**
 * Returns the Monday (start of week) for any given date.
 * Australia uses Monday as the first day of the working week.
 *
 * @param {Date} date
 * @returns {Date} - Midnight of the Monday of that week
 */
export const getMondayOfWeek = (date) => {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sunday, 1 = Monday, ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

/**
 * Returns a string key "YYYY-MM-DD" representing the Monday of the week.
 * Used to group shifts by week.
 */
const getWeekKey = (date) => {
  const monday = getMondayOfWeek(date);
  return toLocalDateKey(monday);
};

/**
 * Calculates total visa days accumulated across all eligible works and their shifts.
 *
 * Only works with type 'regular' and australia88Eligible === true are counted.
 * Shifts are grouped by week (Mon–Sun) and each week is counted with
 * getVisaDaysForWeek. Days from all weeks are summed.
 *
 * Only shifts already worked (ended by `now`) count: a rostered shift for next
 * week is not a visa day yet.
 *
 * @param {Array} shifts - All traditional shifts from DataContext
 * @param {Array} works  - All traditional works from DataContext
 * @param {Date}  [now]  - Reference time, defaults to the current time
 * @param {Function} [getShiftHours] - Hours that count for a shift. The app passes
 *   paid hours (breaks and Live Mode pauses deducted); defaults to start→end.
 * @returns {{
 *   totalDays: number,
 *   weeklyBreakdown: Array<{ weekKey, weekStart, weekEnd, hours, visaDays, daysWorked, isFullTime }>,
 * }}
 */
const rawShiftHours = (s) => calculateShiftHours(s.startTime, s.endTime);

/** Jobs that count for the visa, by id. */
const getEligibleWorksMap = (works = []) => new Map(
  works
    .filter(w => w.type === 'regular' && w.australia88Eligible === true)
    .map(w => [w.id, w])
);

/** One getVisaDaysForWeek entry for a shift, with its job's thresholds. */
const toVisaEntry = (shift, eligibleWorks, getShiftHours) => ({
  date: shift.startDate || shift.date,
  hours: getShiftHours(shift) || 0,
  ...getWorkVisaThresholds(eligibleWorks.get(shift.workId)),
});

export const calculateTotalVisaDays = (shifts, works, now = new Date(), getShiftHours = rawShiftHours) => {
  const eligibleWorks = getEligibleWorksMap(works);
  const eligibleWorkIds = new Set(eligibleWorks.keys());

  if (eligibleWorkIds.size === 0) {
    return { totalDays: 0, weeklyBreakdown: [] };
  }

  const eligibleShifts = shifts.filter(
    s => s.type === 'regular' && eligibleWorkIds.has(s.workId) && isShiftCompleted(s, now)
  );

  // Group eligible shifts by week key (Monday's date)
  const weekMap = new Map();
  eligibleShifts.forEach(shift => {
    const dateStr = shift.startDate || shift.date;
    if (!dateStr) return;
    const key = getWeekKey(createSafeDate(dateStr));
    if (!weekMap.has(key)) weekMap.set(key, []);
    weekMap.get(key).push(shift);
  });

  // Build breakdown: one entry per week with hours worked and visa days earned
  const weeklyBreakdown = [];
  weekMap.forEach((weekShifts, weekKey) => {
    const weekStart = createSafeDate(weekKey);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const entries = weekShifts.map((s) => toVisaEntry(s, eligibleWorks, getShiftHours));
    const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);
    const { visaDays, daysWorked, isFullTime } = getVisaDaysForWeek(entries);

    weeklyBreakdown.push({
      weekKey,
      weekStart,
      weekEnd,
      hours: totalHours,
      visaDays,
      daysWorked,
      isFullTime,
    });
  });

  // Chronological order for display
  weeklyBreakdown.sort((a, b) => a.weekStart - b.weekStart);

  const totalDays = roundVisaDays(weeklyBreakdown.reduce((sum, w) => sum + w.visaDays, 0));

  return { totalDays, weeklyBreakdown };
};

/**
 * Formats a week's date range compactly for display, using the browser's
 * locale-aware month name.
 * Same month: "Nov 4–10". Different months: "Oct 28 – Nov 3".
 *
 * @param {Date} weekStart
 * @param {Date} weekEnd
 * @param {string} [locale] - BCP 47 locale tag (e.g. i18n.language). Defaults to 'en'.
 */
export const formatWeekRange = (weekStart, weekEnd, locale = 'en') => {
  const startMonth = weekStart.toLocaleDateString(locale, { month: 'short' });
  const startDay = weekStart.getDate();
  const endDay = weekEnd.getDate();

  if (weekStart.getMonth() === weekEnd.getMonth()) {
    return `${startMonth} ${startDay}–${endDay}`;
  }

  const endMonth = weekEnd.toLocaleDateString(locale, { month: 'short' });
  return `${startMonth} ${startDay} – ${endMonth} ${endDay}`;
};

/**
 * Aggregates a weekly breakdown (see calculateTotalVisaDays) into calendar months.
 * A week is attributed to the month its Monday falls in — the same week is never
 * split across two months, keeping the sum of monthly totals equal to the sum
 * of weekly totals.
 *
 * @param {Array} weeklyBreakdown - Output of calculateTotalVisaDays
 * @returns {Array<{ monthKey, monthStart, hours, visaDays }>} Chronological order
 */
export const getMonthlyBreakdown = (weeklyBreakdown) => {
  const monthMap = new Map();

  weeklyBreakdown.forEach((week) => {
    const monthStart = new Date(week.weekStart.getFullYear(), week.weekStart.getMonth(), 1);
    const monthKey = `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, '0')}`;

    if (!monthMap.has(monthKey)) {
      monthMap.set(monthKey, { monthKey, monthStart, hours: 0, visaDays: 0 });
    }
    const entry = monthMap.get(monthKey);
    entry.hours += week.hours;
    entry.visaDays = roundVisaDays(entry.visaDays + week.visaDays);
  });

  return Array.from(monthMap.values()).sort((a, b) => a.monthStart - b.monthStart);
};

// ---------------------------------------------------------------------------
// Finish line (F-1): where the user lands if they work their roster, and what
// would make the current week count as a full one.
// ---------------------------------------------------------------------------

const PACE_WEEKS = 4;

/**
 * What separates a week from counting as a full-time week (7 visa days).
 * Hours are expressed against the full-time threshold of the job with the most
 * hours that week (the job that sets the rule in practice).
 *
 * @param {Array} entries - getVisaDaysForWeek entries for one Mon–Sun week
 * @returns {{ visaDays, daysWorked, isFullTime, daysMissing: number, hoursMissing: number, gain: number }}
 *   gain: visa days added if the week became full-time.
 */
export const getFullWeekGap = (entries = []) => {
  const week = getVisaDaysForWeek(entries);
  if (week.isFullTime) return { ...week, daysMissing: 0, hoursMissing: 0, gain: 0 };

  const hoursByThreshold = new Map();
  entries.forEach(({ hours, fullTimeWeeklyHours = DEFAULT_FULL_TIME_WEEKLY_HOURS }) => {
    if (hours > 0) hoursByThreshold.set(fullTimeWeeklyHours, (hoursByThreshold.get(fullTimeWeeklyHours) || 0) + hours);
  });
  let referenceFullTime = DEFAULT_FULL_TIME_WEEKLY_HOURS;
  let most = -1;
  hoursByThreshold.forEach((h, ft) => { if (h > most) { most = h; referenceFullTime = ft; } });

  return {
    ...week,
    daysMissing: Math.max(0, FULL_TIME_MIN_DAYS - week.daysWorked),
    hoursMissing: Math.round(Math.max(0, (1 - week.fullTimeFraction) * referenceFullTime) * 10) / 10,
    gain: roundVisaDays(FULL_TIME_WEEK_VISA_DAYS - week.visaDays),
  };
};

/**
 * Projects visa progress from the user's own shifts.
 *
 * - Roster: shifts not worked yet are simulated with the real weekly rule, day
 *   by day, so a week that turns full-time on its 5th day jumps to 7 on that
 *   date. Gives the exact date the target is reached, if the roster gets there.
 * - Pace: average visa days per week over the last complete weeks (up to 4,
 *   never before the first worked week; empty weeks count as 0). Extends from
 *   the end of the roster to estimate a date when the roster falls short.
 *
 * @param {object} params
 * @param {Array} params.shifts
 * @param {Array} params.works
 * @param {number} params.currentDays - days already counted (manual days included)
 * @param {number} params.target - the year's goal (getYear1TargetDays or YEAR2_TARGET_DAYS)
 * @param {Date} [params.now]
 * @param {Function} [params.getShiftHours]
 * @param {string|null} [params.sinceDate] - "YYYY-MM-DD"; only shifts from this date (Year 2 cutover)
 * @returns {null | {
 *   complete: boolean, target: number, currentDays: number,
 *   scheduledDays: number, projectedDays: number,
 *   rosterFinishDate: string|null, lastScheduledDate: string|null,
 *   paceDaysPerWeek: number|null, paceWeeks: number, paceFinishDate: string|null,
 *   currentWeek: ReturnType<typeof getFullWeekGap> & { weekKey: string, freeDaysLeft: number, reachable: boolean }
 * }} null when no job counts for the visa
 */
export const projectVisaProgress = ({
  shifts = [],
  works = [],
  currentDays = 0,
  target = SECOND_VISA_DAYS,
  now = new Date(),
  getShiftHours = rawShiftHours,
  sinceDate = null,
}) => {
  const eligibleWorks = getEligibleWorksMap(works);
  if (eligibleWorks.size === 0) return null;

  const todayKey = toLocalDateKey(now);
  const thisWeekKey = getWeekKey(now);
  const pool = shifts.filter((s) => {
    const d = s.startDate || s.date;
    return d && s.type === 'regular' && eligibleWorks.has(s.workId) && (!sinceDate || d >= sinceDate);
  });

  // Group by week, each entry flagged worked / scheduled
  const weeks = new Map();
  pool.forEach((s) => {
    const entry = { ...toVisaEntry(s, eligibleWorks, getShiftHours), worked: isShiftCompleted(s, now) };
    const key = getWeekKey(createSafeDate(entry.date));
    if (!weeks.has(key)) weeks.set(key, []);
    weeks.get(key).push(entry);
  });

  // ── Roster simulation ──────────────────────────────────────────────────
  let cumulative = currentDays;
  let scheduledDays = 0;
  let rosterFinishDate = currentDays >= target ? todayKey : null;
  let lastScheduledDate = null;

  [...weeks.keys()].sort().forEach((key) => {
    const entries = weeks.get(key);
    const scheduled = entries.filter((e) => !e.worked);
    if (scheduled.length === 0) return;
    const base = getVisaDaysForWeek(entries.filter((e) => e.worked)).visaDays;
    const dates = [...new Set(scheduled.map((e) => e.date))].sort();
    dates.forEach((date) => {
      const prefix = entries.filter((e) => e.worked || e.date <= date);
      const gained = Math.max(0, getVisaDaysForWeek(prefix).visaDays - base);
      if (!rosterFinishDate && cumulative + gained >= target - 1e-9) rosterFinishDate = date;
    });
    const weekGain = Math.max(0, getVisaDaysForWeek(entries).visaDays - base);
    cumulative += weekGain;
    scheduledDays += weekGain;
    const last = dates[dates.length - 1];
    if (!lastScheduledDate || last > lastScheduledDate) lastScheduledDate = last;
  });

  // ── Pace over the last complete weeks ──────────────────────────────────
  const workedWeekDays = new Map();
  weeks.forEach((entries, key) => {
    const worked = entries.filter((e) => e.worked);
    if (worked.length) workedWeekDays.set(key, getVisaDaysForWeek(worked).visaDays);
  });
  const firstWorkedWeek = [...workedWeekDays.keys()].sort()[0];
  let paceWeeks = 0;
  let paceTotal = 0;
  for (let i = 1; i <= PACE_WEEKS && firstWorkedWeek; i += 1) {
    const key = addDaysToDateKey(thisWeekKey, -7 * i);
    if (key < firstWorkedWeek) break;
    paceTotal += workedWeekDays.get(key) || 0;
    paceWeeks += 1;
  }
  const paceDaysPerWeek = paceWeeks > 0 ? roundVisaDays(paceTotal / paceWeeks) : null;

  let paceFinishDate = null;
  const remaining = target - cumulative;
  if (!rosterFinishDate && remaining > 0 && paceDaysPerWeek > 0) {
    const from = lastScheduledDate && lastScheduledDate > todayKey ? lastScheduledDate : todayKey;
    paceFinishDate = addDaysToDateKey(from, Math.ceil((remaining / paceDaysPerWeek) * 7));
  }

  // ── This week: can it still become a full-time week? ───────────────────
  const thisWeekEntries = weeks.get(thisWeekKey) || [];
  const gap = getFullWeekGap(thisWeekEntries);
  const busyDates = new Set(thisWeekEntries.map((e) => e.date));
  let freeDaysLeft = 0;
  for (let i = 0; i < 7; i += 1) {
    const d = addDaysToDateKey(thisWeekKey, i);
    if (d >= todayKey && !busyDates.has(d)) freeDaysLeft += 1;
  }
  const currentWeek = {
    ...gap,
    weekKey: thisWeekKey,
    freeDaysLeft,
    reachable: !gap.isFullTime && gap.daysMissing <= freeDaysLeft,
  };

  return {
    complete: currentDays >= target,
    target,
    currentDays,
    scheduledDays: roundVisaDays(scheduledDays),
    projectedDays: roundVisaDays(cumulative),
    rosterFinishDate,
    lastScheduledDate,
    paceDaysPerWeek,
    paceWeeks,
    paceFinishDate,
    currentWeek,
  };
};

// ---------------------------------------------------------------------------
// Share stories (F-11): the figures and the "profile" shown on the images
// ---------------------------------------------------------------------------

export const VISA_PROFILES = ['finisher', 'fullTimer', 'starter', 'steady', 'hunter'];

/**
 * Figures for the shareable progress stories, from data the tracker already has.
 *
 * Profile (one, first match): finisher (goal met) · fullTimer (half or more of
 * the weeks worked were full-time, at least 2 weeks) · starter (under 15 days)
 * · steady (pace of 3+ days a week) · hunter (everyone else).
 *
 * @param {object} p
 * @param {number} p.days - days counted for the active year
 * @param {number} p.goal - the year's goal (88/120 or 179)
 * @param {1|2} p.year
 * @param {Array} p.weeklyBreakdown - worked weeks of the active year ({ weekStart, hours, visaDays, isFullTime })
 * @param {object|null} [p.projection] - projectVisaProgress result
 */
export const buildVisaShareStats = ({ days, goal, year, weeklyBreakdown = [], projection = null }) => {
  const weeks = weeklyBreakdown.filter((w) => w.visaDays > 0);
  const fullTimeWeeks = weeks.filter((w) => w.isFullTime).length;
  const best = weeks.reduce((top, w) => (!top || w.visaDays > top.visaDays ? w : top), null);
  const pace = projection?.paceDaysPerWeek ?? null;

  let profile = 'hunter';
  if (days >= goal) profile = 'finisher';
  else if (weeks.length >= 2 && fullTimeWeeks / weeks.length >= 0.5) profile = 'fullTimer';
  else if (days < 15) profile = 'starter';
  else if (pace >= 3) profile = 'steady';

  const finishDate = projection?.rosterFinishDate || projection?.paceFinishDate || null;

  return {
    days: roundVisaDays(Math.min(days, goal)),
    goal,
    year,
    remaining: roundVisaDays(Math.max(0, goal - days)),
    percent: Math.min(100, Math.round((days / goal) * 100)),
    weeksWorked: weeks.length,
    fullTimeWeeks,
    hours: Math.round(weeks.reduce((sum, w) => sum + (w.hours || 0), 0)),
    bestWeek: best ? { visaDays: best.visaDays, weekStart: best.weekStart } : null,
    finishDate,
    finishIsEstimate: !projection?.rosterFinishDate && !!projection?.paceFinishDate,
    pace,
    profile,
  };
};
