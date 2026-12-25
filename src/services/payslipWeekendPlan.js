// src/services/payslipWeekendPlan.js
// "Match the payslip": when the payslip pays Saturday / Sunday hours the shifts
// don't have, a plan that puts them where the payslip says. The missing
// weekend hours go on the period's free Saturdays / Sundays (split evenly),
// and, when the total hours would then go past the payslip's, the weekday
// shifts get shorter by the same amount, spread evenly, so no day is deleted.
// Pure: the plan is shown to the user before anything is saved.

const QUARTER = 15;
const MIN_KEEP = 60; // a shortened shift keeps at least an hour
const MAX_NEW = 12 * 60; // a new weekend shift is at most 12 h
const DEFAULT_START = '09:00';

const toMin = (hhmm) => {
  const [h, m] = String(hhmm || '').split(':').map(Number);
  return Number.isFinite(h) ? h * 60 + (Number.isFinite(m) ? m : 0) : null;
};
const toHHMM = (min) => {
  const m = ((min % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};
const weekday = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).getDay();
};
const addDays = (iso, n) => {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + n);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
};
const durationMin = (shift) => {
  const s = toMin(shift.startTime);
  const e = toMin(shift.endTime);
  if (s === null || e === null) return 0;
  return e > s ? e - s : e + 1440 - s;
};
// Split `total` minutes in `n` quarter-hour parts; the leftover quarters go first
const splitQuarters = (total, n) => {
  const quarters = Math.round(total / QUARTER);
  const base = Math.floor(quarters / n);
  const extra = quarters - base * n;
  return Array.from({ length: n }, (_, i) => (base + (i < extra ? 1 : 0)) * QUARTER);
};

const mostCommonStart = (shifts) => {
  const counts = new Map();
  shifts.forEach((s) => { if (s.startTime) counts.set(s.startTime, (counts.get(s.startTime) || 0) + 1); });
  let best = DEFAULT_START;
  let max = 0;
  counts.forEach((c, k) => { if (c > max) { best = k; max = c; } });
  return best;
};

/**
 * @param {object} payslip - with periodStart / periodEnd ('YYYY-MM-DD')
 * @param {object} check - getPayslipPayCheck result (days, weekendHours, paid, expected, workId)
 * @param {object} rates - getPayslipRates result (hours.saturday / hours.sunday)
 * @returns {null | {
 *   add: Array<{ date, startTime, endTime, minutes, crossesMidnight }>,
 *   shorten: Array<{ shift, date, minutes, endTime, crossesMidnight }>,
 *   weekendMinutes: number }}
 */
export function planWeekendFix(payslip, check, rates) {
  const { periodStart, periodEnd } = payslip || {};
  if (!periodStart || !periodEnd || !check || !rates || !check.workId) return null;

  const days = check.days || [];
  const taken = new Set(days.map((d) => d.date));
  const allShifts = days.flatMap((d) => d.shifts);
  const startTime = mostCommonStart(allShifts);

  // Missing weekend hours, onto the free Saturdays / Sundays of the period
  const add = [];
  [[6, 'saturday'], [0, 'sunday']].forEach(([dow, key]) => {
    const missing = Math.round(((rates.hours?.[key] || 0) - (check.weekendHours?.[key] || 0)) * 60);
    if (missing < 30) return;
    const free = [];
    for (let d = periodStart; d <= periodEnd; d = addDays(d, 1)) {
      if (weekday(d) === dow && !taken.has(d)) free.push(d);
    }
    if (free.length === 0) return;
    const parts = splitQuarters(missing, free.length);
    if (parts.some((p) => p > MAX_NEW)) return;
    free.forEach((date, i) => {
      if (parts[i] <= 0) return;
      const end = toMin(startTime) + parts[i];
      add.push({ date, startTime, endTime: toHHMM(end), minutes: parts[i], crossesMidnight: end >= 1440 });
    });
  });
  if (add.length === 0) return null;
  add.sort((a, b) => a.date.localeCompare(b.date));
  const weekendMinutes = add.reduce((sum, a) => sum + a.minutes, 0);

  // Hours past the payslip's total come off the weekday shifts, evenly
  const paidMin = Math.round((Number(check.paid?.hours) || 0) * 60);
  const expectedMin = Math.round((Number(check.expected?.hours) || 0) * 60);
  let toRemove = Math.max(0, expectedMin + weekendMinutes - paidMin);
  const shorten = [];
  if (toRemove >= QUARTER) {
    // Latest first, so the leftover quarters land at the end of the period
    const weekdayShifts = days
      .filter((d) => ![0, 6].includes(weekday(d.date)))
      .flatMap((d) => d.shifts.map((shift) => ({ shift, date: d.date, room: durationMin(shift) - MIN_KEEP })))
      .filter((s) => s.room >= QUARTER)
      .sort((a, b) => b.date.localeCompare(a.date) || String(b.shift.startTime).localeCompare(String(a.shift.startTime)));
    const room = weekdayShifts.reduce((sum, s) => sum + s.room, 0);
    if (room < toRemove) return null;

    // Even split; what a short shift can't take passes on to the others
    const cut = new Map();
    let open = weekdayShifts;
    while (toRemove >= QUARTER && open.length > 0) {
      const parts = splitQuarters(toRemove, open.length);
      const next = [];
      for (let i = 0; i < open.length; i += 1) {
        const s = open[i];
        const already = cut.get(s) || 0;
        const take = Math.min(parts[i], s.room - already);
        cut.set(s, already + take);
        toRemove -= take;
        if (s.room - already - take >= QUARTER) next.push(s);
      }
      if (next.length === open.length && parts.every((p) => p === 0)) break;
      open = next;
    }
    weekdayShifts.forEach((s) => {
      const minutes = cut.get(s) || 0;
      if (minutes <= 0) return;
      const end = toMin(s.shift.startTime) + durationMin(s.shift) - minutes;
      shorten.push({ shift: s.shift, date: s.date, minutes, endTime: toHHMM(end), crossesMidnight: end >= 1440 });
    });
    shorten.sort((a, b) => a.date.localeCompare(b.date));
  }

  return { add, shorten, weekendMinutes };
}

/**
 * The plan as data to save: new shifts and edits for the shortened ones.
 * @returns {{ newShifts: object[], edits: Array<{ id, data }> }}
 */
export function weekendPlanChanges(plan, workId) {
  if (!plan) return { newShifts: [], edits: [] };
  const newShifts = plan.add.map((a) => ({
    workId,
    startDate: a.date,
    startTime: a.startTime,
    endTime: a.endTime,
    crossesMidnight: a.crossesMidnight,
    hadBreak: false,
    breakMinutes: 0,
    notes: '',
    createdWith: 'payslip',
  }));
  const edits = plan.shorten.map(({ shift, endTime, crossesMidnight }) => {
    const { id, ...rest } = shift;
    return { id, data: { ...rest, endTime, crossesMidnight, endDate: '' } };
  });
  return { newShifts, edits };
}
