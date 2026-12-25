// src/services/payslipSuper.js
// Superannuation on Australian payslips: is the employer paying at least the
// super guarantee, and what a working holiday maker could get back with the
// DASP when they leave.
//
// Sources (checked 2026-12-25):
// - SG rate 12% from 1 July 2025, the last scheduled rise; 11.5% in 2024-25.
//   The rate follows the payment date, so a payslip paid on or after 1 July
//   uses the new rate. ato.gov.au "How much super to pay".
// - Payday Super from 1 July 2026: super is paid with each pay, within 7
//   business days, on qualifying earnings (ordinary time earnings, so not
//   overtime). ato.gov.au/paydaysuper
// - DASP: funds withhold 65% on the part of the payment from contributions
//   made on a 417 or 462 visa. ato.gov.au/dasp

/** SG rate by the date the pay was made, newest first. */
export const SG_RATES = [
  { from: '2025-07-01', rate: 0.12 },
  { from: '2024-07-01', rate: 0.115 },
  { from: '2023-07-01', rate: 0.11 },
  { from: '2022-07-01', rate: 0.105 },
];

/** DASP tax on super from working holiday (417/462) contributions. */
export const DASP_WHM_TAX = 0.65;

export const ATO_DASP_URL = 'https://www.ato.gov.au/dasp';

// The pay date isn't stored: the period end is the closest date we have (pay
// usually goes out a few days later, which only matters around 1 July).
export const sgRateFor = (dateKey) => {
  if (!dateKey) return null;
  const hit = SG_RATES.find((r) => dateKey >= r.from);
  return hit ? hit.rate : null;
};

const round2 = (n) => Math.round(n * 100) / 100;
const OVERTIME_RE = /overtime|\bo\/?t\b|double\s*time|time\s*and\s*a\s*half/i;

/**
 * What super is paid on: worked time, penalties and leave read from the
 * payslip, without overtime or allowances. With no rows, the gross.
 * @returns {{ base: number, fromRows: boolean }}
 */
export const superBase = (payslip) => {
  const rows = Array.isArray(payslip?.earnings) ? payslip.earnings : [];
  const counted = rows.filter((r) => ['worked', 'penalty', 'leave'].includes(r.kind) && !OVERTIME_RE.test(r.description || ''));
  if (counted.length > 0) {
    return { base: round2(counted.reduce((sum, r) => sum + (Number(r.amount) || 0), 0)), fromRows: true };
  }
  return { base: Number(payslip?.gross) || 0, fromRows: false };
};

/**
 * @returns {null | {
 *   status: 'ok' | 'low' | 'missing',
 *   paid: number|null, expected: number, rate: number,
 *   base: number, fromRows: boolean, difference: number
 * }}
 */
export const getSuperCheck = (payslip) => {
  const rate = sgRateFor(payslip?.periodEnd);
  if (!rate || !(Number(payslip?.gross) > 0)) return null;
  const { base, fromRows } = superBase(payslip);
  const expected = round2(base * rate);
  const paid = Number(payslip.superannuation) > 0 ? Number(payslip.superannuation) : null;
  if (paid === null) return { status: 'missing', paid, expected, rate, base, fromRows, difference: expected };
  // A dollar or 2% of slack for rounding and allowances that do count
  const tolerance = Math.max(1, expected * 0.02);
  const difference = round2(expected - paid);
  return { status: difference > tolerance ? 'low' : 'ok', paid, expected, rate, base, fromRows, difference };
};

/**
 * Super on the user's payslips, by employer, and what a working holiday maker
 * would get back from it with the DASP.
 * @param {Array} payslips complete payslips
 */
export const getSuperSummary = (payslips = []) => {
  const byEmployer = new Map();
  let total = 0;
  let count = 0;
  let missing = 0;
  payslips.forEach((p) => {
    const paid = Number(p.superannuation) > 0 ? Number(p.superannuation) : 0;
    if (!paid) { missing += 1; return; }
    count += 1;
    total += paid;
    const key = p.employer || '';
    byEmployer.set(key, round2((byEmployer.get(key) || 0) + paid));
  });
  total = round2(total);
  return {
    total,
    payslipsWithSuper: count,
    payslipsWithout: missing,
    employers: [...byEmployer.entries()].map(([employer, amount]) => ({ employer, amount })).sort((a, b) => b.amount - a.amount),
    daspTax: round2(total * DASP_WHM_TAX),
    daspNet: round2(total * (1 - DASP_WHM_TAX)),
  };
};
