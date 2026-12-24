// src/services/payslipPayCheck.js
// F-10: was the work on a payslip paid what the shifts say it should be?
//
// Compares the payslip's worked earnings (ordinary hours, penalties, overtime:
// the rows the parser classified as 'worked' or 'penalty') against the gross
// pay Orary works out for the shifts logged in the pay period. Leave and
// allowances are on the payslip too but are not shift pay, so they're listed
// apart and never counted as a difference.

import { matchPayslipWork } from '../utils/payslipMatch';

const round2 = (n) => Math.round(n * 100) / 100;
const shiftDate = (s) => s.startDate || s.date;

// Differences below this are rounding (cents, minutes), not missing pay.
export const PAY_CHECK_TOLERANCE = 1;
const toleranceFor = (expected) => Math.max(PAY_CHECK_TOLERANCE, expected * 0.01);

const sumAmounts = (rows) => round2(rows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0));

/**
 * The hourly rate a job made from this payslip should start with: the rate
 * of its main worked row (the one with the most hours). Without rows, the
 * gross per hour, which can include leave and allowances.
 * @returns {number|null}
 */
export function getPayslipBaseRate(payslip) {
  const worked = (Array.isArray(payslip?.earnings) ? payslip.earnings : [])
    .filter((r) => r.kind === 'worked' && Number(r.rate) >= 5 && Number(r.hours) > 0)
    .sort((a, b) => b.hours - a.hours);
  if (worked.length > 0) return round2(worked[0].rate);
  const gross = Number(payslip?.gross) || 0;
  const hours = Number(payslip?.hours) || 0;
  return gross > 0 && hours > 0 ? round2(gross / hours) : null;
}

/**
 * @param {object} args
 * @param {object} args.payslip - { periodStart, periodEnd, gross, hours, employer?, earnings? }
 * @param {object[]} args.shifts - all the user's shifts
 * @param {object[]} args.works - hourly jobs ({ id, name, australia88BusinessName? })
 * @param {(shift: object) => { total: number, hours: number }} args.calculatePayment
 * @returns {null | {
 *   status: 'noShifts' | 'noLines' | 'match' | 'under' | 'over',
 *   workId: string|null,
 *   paid: { hours: number, amount: number|null },
 *   expected: { hours: number, amount: number },
 *   difference: number|null,        // paid - expected; negative = paid less
 *   others: { leave: number, other: number, rows: object[], unread: number },
 *   days: Array<{ date: string, hours: number, amount: number, shifts: object[] }>,
 *   weekendHours: { saturday: number, sunday: number },   // in the shifts
 * }}
 */
export function getPayslipPayCheck({ payslip, shifts = [], works = [], calculatePayment }) {
  const { periodStart, periodEnd } = payslip || {};
  if (!periodStart || !periodEnd || typeof calculatePayment !== 'function') return null;

  // The payslip's job: by employer name, or the only job with shifts in the
  // period. When it can't be told, all hourly shifts of the period count.
  const workIds = new Set(works.map((w) => w.id));
  const workId = matchPayslipWork(payslip, works, shifts);
  const inPeriod = shifts.filter((s) => s.type !== 'delivery'
    && (workId ? s.workId === workId : workIds.has(s.workId))
    && shiftDate(s) >= periodStart && shiftDate(s) <= periodEnd);

  const byDate = new Map();
  inPeriod.forEach((shift) => {
    const pay = calculatePayment(shift) || {};
    const date = shiftDate(shift);
    const day = byDate.get(date) || { date, hours: 0, amount: 0, shifts: [] };
    day.hours += Number(pay.hours) || 0;
    day.amount += Number(pay.total) || 0;
    day.shifts.push(shift);
    byDate.set(date, day);
  });
  const days = [...byDate.values()]
    .map((d) => ({ ...d, hours: round2(d.hours), amount: round2(d.amount) }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const expected = {
    hours: round2(days.reduce((sum, d) => sum + d.hours, 0)),
    amount: round2(days.reduce((sum, d) => sum + d.amount, 0)),
  };
  // Weekend hours in the shifts, to compare with the payslip's weekend lines
  const weekday = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).getDay(); };
  const weekendHours = {
    saturday: round2(days.filter((d) => weekday(d.date) === 6).reduce((sum, d) => sum + d.hours, 0)),
    sunday: round2(days.filter((d) => weekday(d.date) === 0).reduce((sum, d) => sum + d.hours, 0)),
  };

  const rows = Array.isArray(payslip.earnings) ? payslip.earnings : [];
  const forWork = rows.filter((r) => r.kind === 'worked' || r.kind === 'penalty');
  const leaveRows = rows.filter((r) => r.kind === 'leave');
  const otherRows = rows.filter((r) => r.kind === 'other');
  // Whatever the gross has beyond the rows read (lines without rate × hours)
  // is shown as "other" too, so the parts always add up to the gross.
  const unread = rows.length > 0 ? round2((Number(payslip.gross) || 0) - sumAmounts(rows)) : 0;

  const paid = {
    hours: Number(payslip.hours) || 0,
    amount: forWork.length > 0 ? sumAmounts(forWork) : null,
  };
  const others = {
    leave: sumAmounts(leaveRows),
    other: round2(sumAmounts(otherRows) + (unread > 0.5 ? unread : 0)),
    rows: [...leaveRows, ...otherRows],
    unread: unread > 0.5 ? unread : 0,
  };

  let status;
  let difference = null;
  if (days.length === 0) status = 'noShifts';
  else if (paid.amount === null) status = 'noLines';
  else {
    difference = round2(paid.amount - expected.amount);
    if (Math.abs(difference) <= toleranceFor(expected.amount)) status = 'match';
    else status = difference < 0 ? 'under' : 'over';
  }

  return { status, workId, paid, expected, difference, others, days, weekendHours };
}
