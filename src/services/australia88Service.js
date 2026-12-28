// src/services/australia88Service.js
// Pure calculation logic for the Australian Working Holiday Visa tracker
// (specified work for a 2nd and 3rd visa; still called "88 days" in the code).
// No React dependencies — safe to import anywhere.

import { AU_NEXT_VISA } from '../data/visas/au/programs';
import { calculateShiftHours } from '../utils/time';
import { createSafeDate, toLocalDateKey, addDaysToDateKey } from '../utils/time';
import { isShiftCompleted } from '../utils/shiftUtils';

// The rules (days, dates) are data: data/visas/au/programs.js explains them.
// Read the active Year 1 goal through getYear1TargetDays (the app: useAustralia88).
const { second, third, fullTimeWeek } = AU_NEXT_VISA;
export const SECOND_VISA_DAYS_LEGACY = second.transition.days;
export const SECOND_VISA_DAYS = second.days;
export const SECOND_VISA_TRANSITION_DEADLINE = second.transition.lodgeBy;
export const YEAR2_TARGET_DAYS = third.days;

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

/**
 * Should the user be told to register for the ballot? Everyone except whoever
 * is lodging a 2nd visa under the transition (until 28 Feb 2027).
 */
export const needsVisaRegistration = ({ rule, year2Active = false }, todayKey = toLocalDateKey(new Date())) =>
  year2Active || !(rule === SECOND_VISA_RULES.TRANSITIONAL && isSecondVisaTransitionOpen(todayKey));

// ── How visa days are counted ────────────────────────────────────────────────
// Home Affairs ("Specified work" pages, 417 and 462, checked 2026-12-14):
// you must complete "the same number of normal work days or shifts as a
// full-time employee in that role and industry would normally work" in the
// 88/120 (or 179) calendar-day period, and the requirement is "based on
// eligible calendar days of specified work rather than simply the number of
// shifts". Its examples: 5 days a week for 88 days meets 88; 5 days a
// fortnight for 122 days counts 61; three 12-hour nursing shifts a week (full
// time for that role) meet it; one calendar day never counts as two.
//
// So, per Monday–Sunday week:
//   • each date worked counts at most one normal day, in proportion to the
//     job's normal day (short days count less, long days still count one);
//   • normal days are turned into calendar days at 7 ÷ the job's full-time
//     days per week (usually 5, so one day = 1.4; 3 for 12-hour rosters);
//   • a week never counts more than 7.
// Until 2026-11 Orary used an hours→days table (overcounted); until 2026-12 a
// 38 h full-time threshold with one day = one visa day (undercounted
// part-time work). Audit item V88-1.
export const DEFAULT_FULL_TIME_DAYS = fullTimeWeek.days;
export const DEFAULT_STANDARD_DAY_HOURS = fullTimeWeek.dayHours;
export const FULL_TIME_WEEK_VISA_DAYS = fullTimeWeek.countsAsDays;

/** Rounds a day count to one decimal, the precision shown in the UI. */
export const roundVisaDays = (n) => Math.round((Number(n) || 0) * 10) / 10;

/** Per-job thresholds, falling back to the defaults for missing/invalid values. */
export const getWorkVisaThresholds = (work) => {
  const day = Number(work?.australia88StandardDayHours);
  const standardDayHours = day > 0 ? day : DEFAULT_STANDARD_DAY_HOURS;
  let days = Math.round(Number(work?.australia88FullTimeDays));
  // Jobs saved before 2026-12 stored full-time HOURS (australia88FullTimeHours):
  // derive the days from them (36 h of 12 h days = 3).
  const legacyHours = Number(work?.australia88FullTimeHours);
  if (!(days >= 1 && days <= 7) && legacyHours > 0) days = Math.round(legacyHours / standardDayHours);
  return {
    fullTimeDays: days >= 1 && days <= 7 ? days : DEFAULT_FULL_TIME_DAYS,
    standardDayHours,
  };
};

/**
 * Visa days earned in one Monday–Sunday week.
 *
 * @param {Array<{ date: string, hours: number, fullTimeDays?: number, standardDayHours?: number }>} entries
 *   One entry per shift (several shifts or employers on the same date are fine).
 * @returns {{ visaDays: number, daysWorked: number, isFullTime: boolean, fullTimeFraction: number }}
 *   fullTimeFraction: share of a full-time week worked (1 = counts all 7 days).
 */
export const getVisaDaysForWeek = (entries = []) => {
  // date -> { fraction: normal days worked, weighted: the same × 7/fullTimeDays }
  const byDate = new Map();
  entries.forEach(({ date, hours, fullTimeDays = DEFAULT_FULL_TIME_DAYS, standardDayHours = DEFAULT_STANDARD_DAY_HOURS }) => {
    if (!date || !(hours > 0)) return;
    const fraction = hours / standardDayHours;
    const d = byDate.get(date) || { fraction: 0, weighted: 0 };
    d.fraction += fraction;
    d.weighted += fraction * (FULL_TIME_WEEK_VISA_DAYS / fullTimeDays);
    byDate.set(date, d);
  });

  let raw = 0;
  byDate.forEach(({ fraction, weighted }) => {
    // A date is one normal day at most, whatever the hours or employers.
    raw += fraction > 1 ? weighted / fraction : weighted;
  });

  const visaDays = roundVisaDays(Math.min(FULL_TIME_WEEK_VISA_DAYS, raw));
  const fullTimeFraction = Math.min(1, raw / FULL_TIME_WEEK_VISA_DAYS);
  return {
    visaDays,
    daysWorked: byDate.size,
    isFullTime: raw >= FULL_TIME_WEEK_VISA_DAYS - 1e-9,
    fullTimeFraction,
  };
};

/**
 * Estimate for a week known only by totals (the public calculator), assuming
 * the hours are spread evenly over the days worked and the default job
 * (5 full-time days, 7.6 h normal day).
 * @param {number} daysWorked
 * @param {number} hours
 */
export const estimateVisaDaysFromWeekTotals = (daysWorked, hours, {
  fullTimeDays = DEFAULT_FULL_TIME_DAYS,
  standardDayHours = DEFAULT_STANDARD_DAY_HOURS,
} = {}) => {
  const days = Math.min(7, Math.max(0, Math.floor(Number(daysWorked) || 0)));
  const h = Math.max(0, Number(hours) || 0);
  if (days === 0 || h === 0) return 0;
  const perDay = Math.min(1, h / days / standardDayHours);
  return roundVisaDays(Math.min(FULL_TIME_WEEK_VISA_DAYS, days * perDay * (FULL_TIME_WEEK_VISA_DAYS / fullTimeDays)));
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
 * What separates a week from counting all 7 visa days, in the terms of the job
 * with the most hours that week: whole normal days missing, then the hours
 * left over (when less than a normal day is missing).
 *
 * @param {Array} entries - getVisaDaysForWeek entries for one Mon–Sun week
 * @returns {{ visaDays, daysWorked, isFullTime, daysMissing: number, hoursMissing: number, gain: number }}
 *   gain: visa days added if the week became full-time.
 */
export const getFullWeekGap = (entries = []) => {
  const week = getVisaDaysForWeek(entries);
  if (week.isFullTime) return { ...week, daysMissing: 0, hoursMissing: 0, gain: 0 };

  const hoursByJob = new Map();
  entries.forEach(({ hours, fullTimeDays = DEFAULT_FULL_TIME_DAYS, standardDayHours = DEFAULT_STANDARD_DAY_HOURS }) => {
    if (!(hours > 0)) return;
    const key = `${fullTimeDays}|${standardDayHours}`;
    const prev = hoursByJob.get(key) || { hours: 0, fullTimeDays, standardDayHours };
    prev.hours += hours;
    hoursByJob.set(key, prev);
  });
  let ref = { hours: -1, fullTimeDays: DEFAULT_FULL_TIME_DAYS, standardDayHours: DEFAULT_STANDARD_DAY_HOURS };
  hoursByJob.forEach((job) => { if (job.hours > ref.hours) ref = job; });

  // Normal days of the reference job still needed to reach 7.
  const missingNormalDays = Math.max(0, (1 - week.fullTimeFraction) * ref.fullTimeDays);
  const daysMissing = Math.floor(missingNormalDays + 1e-6);
  const hoursMissing = Math.round((missingNormalDays - daysMissing) * ref.standardDayHours * 10) / 10;

  return {
    ...week,
    daysMissing,
    hoursMissing: hoursMissing >= 0.1 ? hoursMissing : 0,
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
 *   countedThisWeek: number,  // visa days already worked this week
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
    countedThisWeek: workedWeekDays.get(thisWeekKey) || 0,
    currentWeek,
  };
};

/**
 * Most visa days that can still be added up to a date: every day left worked
 * full time. Generous on purpose (today counts as free), because it is used to
 * tell someone they can't make it.
 */
const getMaxDaysUntil = (untilKey, { works, countedThisWeek, todayKey }) => {
  const fullTimeDays = Math.min(DEFAULT_FULL_TIME_DAYS, ...works.map((w) => getWorkVisaThresholds(w).fullTimeDays));
  const perDay = FULL_TIME_WEEK_VISA_DAYS / fullTimeDays;
  const thisWeekKey = getWeekKey(createSafeDate(todayKey));
  let total = 0;
  for (let week = thisWeekKey; week <= untilKey; week = addDaysToDateKey(week, 7)) {
    const left = [0, 1, 2, 3, 4, 5, 6].map((i) => addDaysToDateKey(week, i)).filter((d) => d >= todayKey && d <= untilKey).length;
    const room = FULL_TIME_WEEK_VISA_DAYS - (week === thisWeekKey ? countedThisWeek : 0);
    total += Math.min(room, left * perDay);
  }
  return total;
};

/**
 * Whether someone lodging with 88 days gets there by the last day to lodge.
 *
 * @param {object} projection - projectVisaProgress result, toward the 88
 * @param {object} p
 * @param {Array} p.works - jobs that count
 * @param {boolean} [p.daysMayBeMissing] - some job couldn't be checked, so the
 *   count may be short: never 'outOfReach'
 * @param {string} [p.todayKey]
 * @returns {null | { status: 'onTime' | 'behind' | 'outOfReach', maxDays: number, neededPerWeek: number }}
 *   onTime: roster or pace reaches the goal by then · behind: still possible,
 *   working more than now · outOfReach: not even full time every week left.
 *   null once the goal is met or the date has passed.
 */
export const getLodgeDeadlineOutlook = (projection, {
  works = [], daysMayBeMissing = false, todayKey = toLocalDateKey(new Date()),
}) => {
  const deadline = SECOND_VISA_TRANSITION_DEADLINE;
  if (!projection || projection.complete || !isSecondVisaTransitionOpen(todayKey)) return null;
  const { currentDays, target, countedThisWeek, rosterFinishDate, paceFinishDate } = projection;

  const maxDays = roundVisaDays(currentDays + getMaxDaysUntil(deadline, { works, countedThisWeek, todayKey }));
  const weeksLeft = (Math.round((Date.parse(deadline) - Date.parse(todayKey)) / 86400000) + 1) / 7;
  const neededPerWeek = Math.min(FULL_TIME_WEEK_VISA_DAYS, Math.ceil(((target - currentDays) / weeksLeft) * 10 - 1e-6) / 10);
  const finish = rosterFinishDate || paceFinishDate;

  let status = 'behind';
  if (maxDays < target && !daysMayBeMissing) status = 'outOfReach';
  else if (finish && finish <= deadline) status = 'onTime';
  return { status, maxDays, neededPerWeek };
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
