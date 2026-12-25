// src/services/__tests__/payslipCompass.test.js
// A real Compass Group fortnightly payslip (personal data replaced), fed as
// the raw items pdfjs returns. Label / value pairs share rows ("Employee
// Name: … Employer: … Pty Ltd"), penalties are their own section, and several
// amounts come split in fragments ("391.6" + "5", "2,4" + "24" + "." + "38").

import { groupRows, extractFields } from '../payslipParser';
import { getPayslipBaseRate } from '../payslipPayCheck';
import { workNameFromEmployer } from '../../utils/payslipMatch';
import { COMPASS_ITEMS } from '../__fixtures__/compassItems';

const ITEMS = COMPASS_ITEMS.map(([str, x, y, w]) => ({ str, x, y, w }));

const lines = groupRows(ITEMS, 1);
const { data } = extractFields(lines, lines.map((l) => l.text).join('\n'));

describe('extractFields — Compass Group payslip', () => {
  it('reads each value up to the next label on the row', () => {
    expect(data.employer).toBe('Compass Group Remote Hospitality Services Pty Ltd');
    expect(data.employee).toBe('Ana Maria SAMPLE');
    expect(data.location).toBe('ESS QLD Relief Team');
  });

  it('reads the period, gross, tax and worked hours', () => {
    expect(data.periodStart).toBe('2025-09-15');
    expect(data.periodEnd).toBe('2025-09-28');
    expect(data.gross).toBe(2852.38);
    expect(data.tax).toBe(428);
    expect(data.hours).toBe(80);
  });

  it('keeps ordinary time, penalties and the allowance apart', () => {
    expect(data.earnings.map((r) => [r.description, r.amount, r.kind])).toEqual([
      ['Ordinary Time - Casual', 2088.8, 'worked'],
      ['Casual Loading (25%)', 391.65, 'penalty'],
      ['Casual Late Work Penalty', 29, 'penalty'],
      ['Casual Sat Penalty (50%)', 130.55, 'penalty'],
      ['Casual Sun Penalty (75%)', 195.82, 'penalty'],
      ['Casual Laundry Allowance', 16.56, 'other'],
    ]);
  });

  it('makes a job named after the employer, at the ordinary rate', () => {
    expect(workNameFromEmployer(data.employer)).toBe('Compass Group Remote Hospitality Services');
    expect(getPayslipBaseRate(data)).toBe(26.11);
  });

  it('cleans the name saved by the old parser too', () => {
    expect(workNameFromEmployer('Employee Name: Ana Maria SAMPLE Employer: Compass Group')).toBe('Compass Group');
  });
});

describe('extractFields — Compass super', () => {
  it('reads the super paid from the fund table, not the YTD Super Guarantee', () => {
    expect(data.superannuation).toBe(287.16);
  });
});
