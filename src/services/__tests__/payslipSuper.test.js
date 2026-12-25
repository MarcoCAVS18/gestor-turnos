// Super guarantee check and the DASP estimate for working holiday makers.
import { sgRateFor, superBase, getSuperCheck, getSuperSummary, DASP_WHM_TAX } from '../payslipSuper';

test('the SG rate follows the date', () => {
  expect(sgRateFor('2026-12-20')).toBe(0.12);
  expect(sgRateFor('2025-07-01')).toBe(0.12);
  expect(sgRateFor('2025-06-30')).toBe(0.115);
  expect(sgRateFor('2025-01-26')).toBe(0.115);
  expect(sgRateFor('2019-01-01')).toBeNull();
});

test('the base leaves out overtime and allowances, and falls back to gross', () => {
  const p = {
    gross: 1100,
    earnings: [
      { description: 'Ordinary', amount: 800, kind: 'worked' },
      { description: 'Casual loading', amount: 200, kind: 'penalty' },
      { description: 'Overtime 1.5', amount: 80, kind: 'worked' },
      { description: 'Laundry', amount: 20, kind: 'other' },
    ],
  };
  expect(superBase(p)).toEqual({ base: 1000, fromRows: true });
  expect(superBase({ gross: 1000 })).toEqual({ base: 1000, fromRows: false });
});

test('the check: ok, low and missing', () => {
  const base = { gross: 1000, periodEnd: '2026-12-20' };
  expect(getSuperCheck({ ...base, superannuation: 120 }).status).toBe('ok');
  expect(getSuperCheck({ ...base, superannuation: 119.5 }).status).toBe('ok'); // rounding slack
  const low = getSuperCheck({ ...base, superannuation: 100 });
  expect(low).toMatchObject({ status: 'low', expected: 120, difference: 20 });
  expect(getSuperCheck({ ...base, superannuation: null }).status).toBe('missing');
  expect(getSuperCheck({ gross: 0, periodEnd: '2026-12-20' })).toBeNull();
});

test('the summary adds super by employer and estimates the DASP', () => {
  const s = getSuperSummary([
    { employer: 'Farm', superannuation: 120 },
    { employer: 'Farm', superannuation: 80 },
    { employer: 'Cafe', superannuation: 100 },
    { employer: 'Cafe', superannuation: null },
  ]);
  expect(s.total).toBe(300);
  expect(s.employers).toEqual([{ employer: 'Farm', amount: 200 }, { employer: 'Cafe', amount: 100 }]);
  expect(s.payslipsWithout).toBe(1);
  expect(s.daspTax).toBe(300 * DASP_WHM_TAX);
  expect(s.daspNet).toBe(105);
});
