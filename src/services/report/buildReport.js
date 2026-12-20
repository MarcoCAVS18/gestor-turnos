// src/services/report/buildReport.js
// The Premium report's data for one period: every worked shift with its paid
// hours, rates and pay, plus the totals a person, an accountant or an
// employer asks for (by job, by rate, by week and month, by weekday), the
// comparison with the period before, delivery figures and the payslips
// checked against the shifts. Pure: the PDF, Excel and image only draw it.

import { isShiftCompleted, getShiftGrossEarnings } from '../../utils/shiftUtils';
import { toLocalDateKey, addDaysToDateKey } from '../../utils/time';
import { matchPayslipWork } from '../../utils/payslipMatch';
import { previousPeriod, periodLength } from './periods';

export const RATE_TYPES = ['day', 'afternoon', 'night', 'saturday', 'sunday', 'holiday'];
export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

const r2 = (n) => Math.round((n || 0) * 100) / 100;
const shiftDate = (s) => s.startDate || s.date;
const inPeriod = (date, { from, to }) => Boolean(date) && date >= from && date <= to;
const weekdayIndex = (date) => (new Date(`${date}T12:00:00`).getDay() + 6) % 7;
const mondayOf = (date) => addDaysToDateKey(date, -weekdayIndex(date));
const durationHours = (start, end) => {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  let minutes = eh * 60 + em - (sh * 60 + sm);
  if (minutes < 0) minutes += 24 * 60;
  return minutes / 60;
};
const per = (a, b) => (b > 0 ? r2(a / b) : 0);
const change = (now, before) => (before > 0 ? Math.round(((now - before) / before) * 1000) / 10 : null);

/** One row per worked shift, regular or delivery. */
const toRow = (shift, work, calculatePayment) => {
  const date = shiftDate(shift);
  const base = {
    id: shift.id || null,
    date,
    weekday: WEEKDAYS[weekdayIndex(date)],
    workId: shift.workId,
    workName: work?.name || '—',
    start: shift.startTime || '',
    end: shift.endTime || '',
    notes: shift.notes || '',
  };
  if (shift.type === 'delivery') {
    const gross = getShiftGrossEarnings(shift);
    const fuel = Number(shift.fuelExpense) || 0;
    const hours = durationHours(shift.startTime, shift.endTime);
    return {
      ...base,
      kind: 'delivery',
      platform: shift.platform || work?.platform || '',
      hours: r2(hours),
      breakMinutes: 0,
      gross: r2(gross),
      tips: r2(Number(shift.tips) || 0),
      orders: Number(shift.orderCount) || 0,
      km: r2(Number(shift.kilometers) || 0),
      fuel: r2(fuel),
      deductions: r2(fuel),
      net: r2(gross - fuel),
      taxRate: 0,
      rateHours: {},
      rateEarnings: {},
      holiday: false,
    };
  }
  const result = calculatePayment(shift) || {};
  const scheduled = (result.totalMinutesScheduled ?? durationHours(shift.startTime, shift.endTime) * 60) || 0;
  const worked = result.totalMinutesWorked ?? (result.hours || 0) * 60;
  const gross = result.total || 0;
  const net = result.totalWithDiscount ?? gross;
  return {
    ...base,
    kind: 'regular',
    hours: r2(result.hours || 0),
    breakMinutes: Math.max(0, Math.round(scheduled - worked)),
    gross: r2(gross),
    tips: 0,
    deductions: r2(gross - net),
    net: r2(net),
    taxRate: result.appliedDiscount || 0,
    rateHours: Object.fromEntries(RATE_TYPES.map((t) => [t, r2(result.hoursBreakdown?.[t] || 0)])),
    rateEarnings: Object.fromEntries(RATE_TYPES.map((t) => [t, r2(result.breakdown?.[t] || 0)])),
    rates: result.appliedRates || {},
    holiday: Boolean(result.isHoliday),
  };
};

const totalsOf = (rows) => {
  const t = rows.reduce((acc, r) => {
    acc.hours += r.hours;
    acc.gross += r.gross;
    acc.net += r.net;
    acc.deductions += r.deductions;
    acc.tips += r.tips;
    acc.dates.add(r.date);
    return acc;
  }, { hours: 0, gross: 0, net: 0, deductions: 0, tips: 0, dates: new Set() });
  return {
    shifts: rows.length,
    days: t.dates.size,
    hours: r2(t.hours),
    gross: r2(t.gross),
    net: r2(t.net),
    deductions: r2(t.deductions),
    tips: r2(t.tips),
    perHour: per(t.gross, t.hours),
    perShift: per(t.gross, rows.length),
  };
};

const groupBy = (rows, keyOf) => {
  const map = new Map();
  rows.forEach((r) => {
    const k = keyOf(r);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(r);
  });
  return map;
};

/**
 * @param {object} p
 * @param {object[]} p.shifts - regular shifts
 * @param {object[]} [p.deliveryShifts]
 * @param {object[]} p.works - regular jobs
 * @param {object[]} [p.deliveryWorks]
 * @param {object[]} [p.payslips]
 * @param {{ preset?: string, from: string, to: string }} p.period
 * @param {string[]|null} [p.workIds] - only these jobs (null = all)
 * @param {(shift) => object} p.calculatePayment - CalculationsContext's
 * @param {Date} [p.now]
 */
export const buildReport = ({
  shifts = [], deliveryShifts = [], works = [], deliveryWorks = [], payslips = [],
  period, workIds = null, calculatePayment, now = new Date(),
}) => {
  const jobs = new Map([...works, ...deliveryWorks].map((w) => [w.id, w]));
  const wanted = (s) => jobs.has(s.workId) && (!workIds || workIds.includes(s.workId));
  const all = [...shifts.filter((s) => s.type !== 'delivery'), ...deliveryShifts.map((s) => ({ ...s, type: 'delivery' }))].filter(wanted);

  const worked = (range) => all.filter((s) => inPeriod(shiftDate(s), range) && isShiftCompleted(s, now));
  const rows = worked(period)
    .map((s) => toRow(s, jobs.get(s.workId), calculatePayment))
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
  const scheduled = all.filter((s) => inPeriod(shiftDate(s), period) && !isShiftCompleted(s, now)).length;

  const summary = totalsOf(rows);
  const regularRows = rows.filter((r) => r.kind === 'regular');
  const deliveryRows = rows.filter((r) => r.kind === 'delivery');
  summary.fuel = r2(deliveryRows.reduce((s, r) => s + r.fuel, 0));
  summary.taxWithheld = r2(regularRows.reduce((s, r) => s + r.deductions, 0));
  summary.avgShiftHours = per(summary.hours, summary.shifts);
  summary.longestShift = r2(Math.max(0, ...rows.map((r) => r.hours)));
  summary.weekendHours = r2(regularRows.reduce((s, r) => s + r.rateHours.saturday + r.rateHours.sunday, 0));
  summary.holidayHours = r2(regularRows.reduce((s, r) => s + r.rateHours.holiday, 0));
  summary.nightHours = r2(regularRows.reduce((s, r) => s + r.rateHours.night, 0));

  // The period before, same jobs, for the comparison
  const before = previousPeriod(period);
  const prev = totalsOf(worked(before).map((s) => toRow(s, jobs.get(s.workId), calculatePayment)));
  const comparison = {
    from: before.from,
    to: before.to,
    gross: prev.gross,
    hours: prev.hours,
    shifts: prev.shifts,
    grossChange: change(summary.gross, prev.gross),
    hoursChange: change(summary.hours, prev.hours),
    shiftsChange: change(summary.shifts, prev.shifts),
  };

  const byWork = [...groupBy(rows, (r) => r.workId)].map(([workId, list]) => {
    const work = jobs.get(workId);
    const regular = list.filter((r) => r.kind === 'regular');
    return {
      workId,
      name: work?.name || '—',
      kind: list[0].kind,
      baseRate: Number(work?.baseRate) || null,
      firstDate: list[0].date,
      lastDate: list[list.length - 1].date,
      share: per(list.reduce((s, r) => s + r.gross, 0) * 100, summary.gross),
      rateHours: Object.fromEntries(RATE_TYPES.map((t) => [t, r2(regular.reduce((s, r) => s + r.rateHours[t], 0))])),
      ...totalsOf(list),
    };
  }).sort((a, b) => b.gross - a.gross);

  const byRate = RATE_TYPES.map((type) => {
    const hours = regularRows.reduce((s, r) => s + r.rateHours[type], 0);
    const earnings = regularRows.reduce((s, r) => s + r.rateEarnings[type], 0);
    return { type, hours: r2(hours), earnings: r2(earnings), avgRate: per(earnings, hours) };
  }).filter((r) => r.hours > 0);

  const byWeek = [...groupBy(rows, (r) => mondayOf(r.date))]
    // Weeks cut at the ends of the period
    .map(([monday, list]) => {
      const sunday = addDaysToDateKey(monday, 6);
      return { weekStart: monday < period.from ? period.from : monday, weekEnd: sunday > period.to ? period.to : sunday, ...totalsOf(list) };
    })
    .sort((a, b) => a.weekStart.localeCompare(b.weekStart));

  const byMonth = [...groupBy(rows, (r) => r.date.slice(0, 7))]
    .map(([month, list]) => ({ month, ...totalsOf(list) }))
    .sort((a, b) => a.month.localeCompare(b.month));

  const weekdayGroups = groupBy(rows, (r) => r.weekday);
  const byWeekday = WEEKDAYS.map((day) => ({ day, ...totalsOf(weekdayGroups.get(day) || []) }));

  let delivery = null;
  if (deliveryRows.length) {
    const sum = (f) => r2(deliveryRows.reduce((s, r) => s + r[f], 0));
    const t = { orders: sum('orders'), tips: sum('tips'), km: sum('km'), fuel: sum('fuel'), gross: sum('gross'), net: sum('net'), hours: sum('hours') };
    delivery = {
      ...t,
      shifts: deliveryRows.length,
      perOrder: per(t.gross, t.orders),
      perHour: per(t.net, t.hours),
      perKm: per(t.net, t.km),
      byPlatform: [...groupBy(deliveryRows, (r) => r.platform || r.workName)].map(([platform, list]) => ({
        platform,
        shifts: list.length,
        orders: list.reduce((s, r) => s + r.orders, 0),
        hours: r2(list.reduce((s, r) => s + r.hours, 0)),
        gross: r2(list.reduce((s, r) => s + r.gross, 0)),
        tips: r2(list.reduce((s, r) => s + r.tips, 0)),
        net: r2(list.reduce((s, r) => s + r.net, 0)),
      })).sort((a, b) => b.gross - a.gross),
    };
  }

  // Payslips of the period checked against the worked shifts of their job
  const regularJobs = works.filter((w) => !workIds || workIds.includes(w.id));
  const regularShifts = all.filter((s) => s.type !== 'delivery' && isShiftCompleted(s, now));
  const payslipChecks = payslips
    .filter((p) => p.periodStart && p.periodEnd && p.periodEnd >= period.from && p.periodStart <= period.to)
    .map((p) => {
      const workId = matchPayslipWork(p, regularJobs, regularShifts);
      if (!workId) return null;
      const covered = regularShifts.filter((s) => s.workId === workId && inPeriod(shiftDate(s), { from: p.periodStart, to: p.periodEnd }));
      const orary = totalsOf(covered.map((s) => toRow(s, jobs.get(workId), calculatePayment)));
      const hours = Number(p.hours) || 0;
      const gross = Number(p.gross) || 0;
      return {
        periodStart: p.periodStart,
        periodEnd: p.periodEnd,
        workId,
        workName: jobs.get(workId)?.name || '—',
        payslipHours: r2(hours),
        payslipGross: r2(gross),
        payslipTax: r2(Number(p.tax) || 0),
        oraryHours: orary.hours,
        oraryGross: orary.gross,
        hoursDiff: r2(hours - orary.hours),
        grossDiff: r2(gross - orary.gross),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.periodStart.localeCompare(b.periodStart));
  const unmatchedPayslips = payslips.filter((p) => p.periodStart && p.periodEnd && p.periodEnd >= period.from && p.periodStart <= period.to).length - payslipChecks.length;

  return {
    period: { ...period, days: periodLength(period) },
    generatedAt: toLocalDateKey(now),
    jobs: workIds ? workIds.map((id) => jobs.get(id)?.name).filter(Boolean) : null,
    summary,
    comparison,
    byWork,
    byRate,
    byWeek,
    byMonth,
    byWeekday,
    delivery,
    payslips: payslipChecks,
    unmatchedPayslips,
    shifts: rows,
    scheduled,
    empty: rows.length === 0,
  };
};
