// src/services/__tests__/payslipPayCheck.test.js
import { getPayslipPayCheck, getPayslipBaseRate } from '../payslipPayCheck';
import { workNameFromEmployer } from '../../utils/payslipMatch';

const works = [{ id: 'yha', name: 'YHA' }, { id: 'cafe', name: 'Cafe' }];
const RATE = 25.85;
// Flat-rate stand-in for calculationService.calculatePayment
const calculatePayment = (shift) => ({ hours: shift.h, total: shift.h * RATE });
const shift = (date, h, workId = 'yha') => ({ id: `${date}-${workId}`, workId, startDate: date, h });

const payslip = (earnings, extra = {}) => ({
  periodStart: '2025-09-08',
  periodEnd: '2025-09-21',
  gross: 2366.04,
  hours: 20.5,
  employer: 'YHA LTD',
  earnings,
  ...extra,
});

const YHA_ROWS = [
  { description: 'Ordinary', rate: 25.85, hours: 20.5, amount: 529.93, kind: 'worked' },
  { description: 'Annual Leave', rate: 25.8506, hours: 60, amount: 1551.04, kind: 'leave' },
  { description: 'Leave L.17.5%', rate: 271.43, hours: 1, amount: 271.43, kind: 'leave' },
  { description: 'lS P(A450)', rate: 11.24, hours: 1, amount: 11.24, kind: 'other' },
  { description: 'Laundry 1', rate: 2.4, hours: 1, amount: 2.4, kind: 'other' },
];

describe('getPayslipPayCheck', () => {
  it('matches when the worked rows equal the shifts, leave aside', () => {
    const shifts = [shift('2025-09-08', 7.5), shift('2025-09-09', 7.5), shift('2025-09-10', 5.5)];
    const check = getPayslipPayCheck({ payslip: payslip(YHA_ROWS), shifts, works, calculatePayment });
    expect(check.status).toBe('match');
    expect(check.paid).toEqual({ hours: 20.5, amount: 529.93 });
    expect(check.expected.hours).toBe(20.5);
    expect(check.expected.amount).toBeCloseTo(529.93, 1);
    expect(check.others.leave).toBe(1822.47);
    expect(check.others.other).toBe(13.64);
  });

  it('flags the money missing when a logged shift was not paid', () => {
    const shifts = [shift('2025-09-08', 7.5), shift('2025-09-09', 7.5), shift('2025-09-10', 5.5), shift('2025-09-12', 4)];
    const check = getPayslipPayCheck({ payslip: payslip(YHA_ROWS), shifts, works, calculatePayment });
    expect(check.status).toBe('under');
    expect(check.difference).toBeCloseTo(-103.4, 1);
    expect(check.days.map((d) => d.date)).toEqual(['2025-09-08', '2025-09-09', '2025-09-10', '2025-09-12']);
  });

  it('only counts the shifts of the payslip job and of the period', () => {
    const shifts = [
      shift('2025-09-08', 20.5),
      shift('2025-09-09', 6, 'cafe'),
      shift('2025-09-22', 8),
      { ...shift('2025-09-10', 3), type: 'delivery' },
    ];
    const check = getPayslipPayCheck({ payslip: payslip(YHA_ROWS), shifts, works, calculatePayment });
    expect(check.workId).toBe('yha');
    expect(check.expected.hours).toBe(20.5);
    expect(check.status).toBe('match');
  });

  it('cannot compare money on a payslip saved without its rows', () => {
    const check = getPayslipPayCheck({ payslip: payslip(undefined), shifts: [shift('2025-09-08', 8)], works, calculatePayment });
    expect(check.status).toBe('noLines');
    expect(check.paid.amount).toBeNull();
    expect(check.difference).toBeNull();
  });

  it('says so when there are no shifts in the period', () => {
    const check = getPayslipPayCheck({ payslip: payslip(YHA_ROWS), shifts: [], works, calculatePayment });
    expect(check.status).toBe('noShifts');
  });

  it('treats cents of rounding as a match', () => {
    const shifts = [shift('2025-09-08', 20.5)];
    const rows = [{ ...YHA_ROWS[0], amount: 530.2 }];
    const check = getPayslipPayCheck({ payslip: payslip(rows, { gross: 530.2 }), shifts, works, calculatePayment });
    expect(check.status).toBe('match');
  });
});

describe('a job made from a payslip', () => {
  it('starts with the ordinary rate, not gross per hour (which counts leave)', () => {
    expect(getPayslipBaseRate(payslip(YHA_ROWS))).toBe(25.85);
  });

  it('falls back to gross per hour on a payslip without rows', () => {
    expect(getPayslipBaseRate({ gross: 760, hours: 38 })).toBe(20);
    expect(getPayslipBaseRate({ gross: 760, hours: 0 })).toBeNull();
  });

  it.each([
    ['YHA LTD', 'YHA'],
    ['Sunrise Farms Pty Ltd', 'Sunrise Farms'],
    ['Cafe Roma, Inc.', 'Cafe Roma'],
    ['Woolworths', 'Woolworths'],
    [undefined, ''],
  ])('takes its name from the employer: %s → %s', (employer, name) => {
    expect(workNameFromEmployer(employer)).toBe(name);
  });
});
