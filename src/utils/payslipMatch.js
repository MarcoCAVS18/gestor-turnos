// src/utils/payslipMatch.js
// Which job a payslip belongs to. Payslips don't store a job: they carry the
// employer name read from the PDF (when there is one) and a pay period. Used
// by the visa record and the Premium report.

// "YHA LTD" on the payslip is the job "YHA": company suffixes don't count.
const COMPANY_SUFFIX = /\b(pty\.?\s*ltd|p\/l|ltd|limited|inc|llc|gmbh|s\.?a\.?|s\.?l\.?)\.?$/;

const normalize = (text) => String(text ?? '').toLowerCase().normalize('NFD')
  .replace(/[̀-ͯ]/g, '').trim().replace(COMPANY_SUFFIX, '').replace(/[^a-z0-9]/g, '');

const shiftDate = (s) => s.startDate || s.date;

/** "YHA LTD" → "YHA": the employer on a payslip as a job name. */
export const workNameFromEmployer = (employer) => {
  // Payslips saved before the parser cut labels can hold "Employee Name: …
  // Employer: Compass Group": keep what follows the last label.
  const name = String(employer ?? '').replace(/^.*\b[A-Za-z][A-Za-z.()/&' -]{0,30}:\s*/, '').trim().replace(/[\s,]+(pty\.?\s*ltd|p\/l|ltd|limited|inc|llc|gmbh|s\.?a\.?|s\.?l\.?)\.?$/i, '').trim();
  return name.slice(0, 60);
};

/**
 * @param {object} payslip - { employer?, periodStart, periodEnd }
 * @param {object[]} works - candidate jobs ({ id, name, australia88BusinessName? })
 * @param {object[]} shifts - shifts of those jobs
 * @returns {string|null} workId: by employer name, or the only candidate job
 *   with shifts in the pay period; null when it can't be told.
 */
export const matchPayslipWork = (payslip, works = [], shifts = []) => {
  const employer = normalize(payslip?.employer);
  if (employer) {
    const byName = works.find((w) => [w.name, w.australia88BusinessName].some((n) => n && normalize(n) === employer));
    if (byName) return byName.id;
  }
  if (!payslip?.periodStart || !payslip?.periodEnd) return null;
  const ids = new Set(works.map((w) => w.id));
  const inPeriod = new Set(shifts
    .filter((s) => ids.has(s.workId) && shiftDate(s) >= payslip.periodStart && shiftDate(s) <= payslip.periodEnd)
    .map((s) => s.workId));
  return inPeriod.size === 1 ? [...inPeriod][0] : null;
};
