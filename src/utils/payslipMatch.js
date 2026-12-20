// src/utils/payslipMatch.js
// Which job a payslip belongs to. Payslips don't store a job: they carry the
// employer name read from the PDF (when there is one) and a pay period. Used
// by the visa record and the Premium report.

const normalize = (text) => String(text ?? '').toLowerCase().normalize('NFD')
  .replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

const shiftDate = (s) => s.startDate || s.date;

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
