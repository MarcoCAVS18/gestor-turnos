// src/utils/shiftUtils.js

import { addDaysToDateKey, createSafeDate, calculateShiftHours } from './time';

/**
 * Whether a shift crosses midnight: flagged so, or ending at an earlier hour
 * than it starts (e.g. 22:00 → 02:00).
 * @param {object} shift
 * @returns {boolean}
 */
export const shiftCrossesMidnight = (shift) =>
  !!shift.crossesMidnight ||
  !!(shift.startTime && shift.endTime && shift.startTime.split(':')[0] > shift.endTime.split(':')[0]);

/**
 * End date to store for a new shift: an explicit one if given, the day after
 * the start for overnight shifts, otherwise the start date itself.
 * @param {object} shift
 * @param {boolean} crossesMidnight
 * @returns {string} "YYYY-MM-DD"
 */
export const resolveShiftEndDate = (shift, crossesMidnight) => {
  const start = shift.startDate || shift.date;
  if (shift.endDate) return shift.endDate;
  return crossesMidnight && start ? addDaysToDateKey(start, 1) : start;
};

/**
 * Repairs a shift as it is read from Firestore. Until 2026-11 the overnight end
 * date was derived with toISOString() (UTC), so for users ahead of UTC
 * (Australia, NZ, Europe) overnight shifts were stored with endDate === startDate.
 * Anything reading endDate (calendar, hourly stats, the ICS feed) then saw a
 * shift ending before it started. Stored documents are left untouched; the
 * corrected value is applied in memory and written back the next time the
 * shift is saved.
 * @param {object} shift
 * @returns {object} the same shift, or a copy with endDate fixed
 */
export const normalizeShiftDates = (shift) => {
  const start = shift.startDate || shift.date;
  if (start && shiftCrossesMidnight(shift) && (!shift.endDate || shift.endDate <= start)) {
    return { ...shift, endDate: addDaysToDateKey(start, 1) };
  }
  return shift;
};

/**
 * Whether a shift has already been worked: its end (start + duration) is at or
 * before `now`, in local time. Shifts that have not finished are scheduled,
 * not worked, so they must not count as money earned or as visa days.
 * A shift without times counts once its day has ended.
 * @param {object} shift
 * @param {Date} [now]
 * @returns {boolean}
 */
export const isShiftCompleted = (shift, now = new Date()) => {
  const date = shift?.startDate || shift?.date;
  if (!date) return false;
  const start = createSafeDate(date);
  if (shift.startTime && shift.endTime) {
    const [h, m] = shift.startTime.split(':').map(Number);
    start.setHours(h || 0, m || 0, 0, 0);
    const end = new Date(start.getTime() + calculateShiftHours(shift.startTime, shift.endTime) * 3600000);
    return end <= now;
  }
  const endOfDay = new Date(start);
  endOfDay.setDate(endOfDay.getDate() + 1);
  return endOfDay <= now;
};

/**
 * Calculates gross earnings for a shift, handling different data structures.
 * For delivery shifts, it ensures tips are included.
 * @param {object} shift - The shift object.
 * @returns {number} - The gross earnings.
 */
export const getShiftGrossEarnings = (shift) => {
  if (shift.type !== 'delivery') {
    // For non-delivery shifts, we assume there's a 'total' field from a calculation
    // or we can just return 0 if it's not about earnings.
    // This function is primarily for delivery gross earnings.
    return shift.total || 0;
  }

  // For new shifts, totalEarnings is already calculated as baseEarnings + tips.
  // So if baseEarnings exists, totalEarnings is correct.
  if (shift.baseEarnings !== undefined) {
    return shift.totalEarnings || 0;
  }

  // For old shifts, totalEarnings does NOT include tips.
  // So we have to add them.
  return (shift.totalEarnings || 0) + (shift.tips || 0);
};


/**
 * Determines the label of a shift (Day, Afternoon, Night) based on start time.
 * @param {string} startTime - The start time in "HH:mm" format.
 * @param {object} shiftRanges - The user settings ranges object.
 * @returns {string} - The shift label ('Day', 'Afternoon', 'Night').
 */
export const getTagForShift = (startTime, shiftRanges) => {
  const [hour] = startTime.split(':').map(Number);
  const ranges = shiftRanges || {
    dayStart: 6,
    afternoonStart: 14,
    nightStart: 20
  };

  if (hour >= ranges.dayStart && hour < ranges.afternoonStart) {
    return 'Day';
  }
  if (hour >= ranges.afternoonStart && hour < ranges.nightStart) {
    return 'Afternoon';
  }
  return 'Night';
};
// ---------------------------------------------------------------------------
// Quick add (F-5): defaults for a new shift taken from what the user logs
// ---------------------------------------------------------------------------

// createdAt comes back from Firestore as a Timestamp, in memory as a Date
const createdMillis = (shift) => {
  const c = shift?.createdAt;
  if (!c) return 0;
  if (typeof c.toMillis === 'function') return c.toMillis();
  if (c instanceof Date) return c.getTime();
  return typeof c === 'number' ? c : 0;
};

// "Last logged" = most recently created; falls back to date + start time for
// old shifts without createdAt. A roster loaded ahead doesn't win just for
// being furthest in the future.
const byMostRecentlyLogged = (a, b) =>
  createdMillis(b) - createdMillis(a) ||
  `${b.startDate || b.date || ''}T${b.startTime || ''}`.localeCompare(`${a.startDate || a.date || ''}T${a.startTime || ''}`);

/**
 * The most recently logged shift, optionally limited to one job.
 * @param {object[]} shifts
 * @param {string} [workId]
 * @returns {object|null}
 */
export const getLastLoggedShift = (shifts = [], workId) => {
  const pool = workId ? shifts.filter((s) => s.workId === workId) : shifts;
  return pool.length ? [...pool].sort(byMostRecentlyLogged)[0] : null;
};

/**
 * Job to preselect when adding a shift: the one used last, else the only
 * active job, else none (the user picks). Archived jobs are never proposed.
 * @param {object[]} shifts
 * @param {object[]} works - every job, traditional and delivery
 * @returns {string} workId or ''
 */
export const getDefaultWorkId = (shifts = [], works = []) => {
  const active = works.filter((w) => w.active !== false);
  const activeIds = new Set(active.map((w) => w.id));
  const last = getLastLoggedShift(shifts.filter((s) => activeIds.has(s.workId)));
  if (last) return last.workId;
  return active.length === 1 ? active[0].id : '';
};

/**
 * Times to propose for a new shift of a job: those of its last logged shift.
 * @param {object[]} shifts
 * @param {string} workId
 * @returns {{startTime: string, endTime: string, hadBreak?: boolean, breakMinutes?: number}|null}
 */
export const getSuggestedShiftTimes = (shifts = [], workId) => {
  if (!workId) return null;
  const last = getLastLoggedShift(shifts.filter((s) => s.startTime && s.endTime), workId);
  if (!last) return null;
  const times = { startTime: last.startTime, endTime: last.endTime };
  if (last.hadBreak !== undefined) times.hadBreak = last.hadBreak;
  if (last.breakMinutes !== undefined) times.breakMinutes = last.breakMinutes;
  return times;
};

/**
 * Shifts keyed by the day they start. An overnight shift belongs to its start
 * day only, so Calendar, Shifts and Statistics count it once (tester bug 1:
 * Calendar showed it whole on the arrival day too).
 */
export const groupShiftsByStartDate = (shifts = []) => {
  const out = {};
  (shifts || []).forEach((shift) => {
    const date = shift.startDate || shift.date;
    if (!date) return;
    (out[date] = out[date] || []).push(shift);
  });
  return out;
};

const toMinutes = (time) => {
  const [h, m] = String(time).split(':').map(Number);
  return h * 60 + (m || 0);
};

/** [start, end) in minutes since the epoch day of the shift, or null. */
const shiftInterval = (shift) => {
  const date = shift?.startDate || shift?.date;
  if (!date || !shift.startTime || !shift.endTime) return null;
  const [y, mo, d] = date.split('-').map(Number);
  const day = Math.round(Date.UTC(y, mo - 1, d) / 86400000) * 1440;
  const start = day + toMinutes(shift.startTime);
  let end = day + toMinutes(shift.endTime);
  if (end <= start) end += 1440; // overnight
  return [start, end];
};

/**
 * First saved shift whose time overlaps the candidate's (any job), ignoring
 * the shift being edited. Touching ends (15:30 → 15:30) do not count.
 */
export const findOverlappingShift = (candidate, shifts = [], ignoreId) => {
  const a = shiftInterval(candidate);
  if (!a) return null;
  return shifts.find((s) => {
    if (!s || (ignoreId && s.id === ignoreId)) return false;
    const b = shiftInterval(s);
    return b && a[0] < b[1] && b[0] < a[1];
  }) || null;
};
