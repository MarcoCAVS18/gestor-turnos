import { planWeekendFix, weekendPlanChanges } from '../payslipWeekendPlan';

const payslip = { periodStart: '2025-09-15', periodEnd: '2025-09-28' };
const rates = { hours: { saturday: 10, sunday: 10 } };

// Two weeks Monday to Friday, 09:00–17:00: 80 h, nothing on the weekend
const weekdays = ['2025-09-15', '2025-09-16', '2025-09-17', '2025-09-18', '2025-09-19',
  '2025-09-22', '2025-09-23', '2025-09-24', '2025-09-25', '2025-09-26'];
const makeCheck = (overrides = {}) => ({
  workId: 'w1',
  paid: { hours: 80 },
  expected: { hours: 80 },
  weekendHours: { saturday: 0, sunday: 0 },
  days: weekdays.map((date, i) => ({
    date,
    hours: 8,
    shifts: [{ id: `s${i}`, workId: 'w1', startDate: date, startTime: '09:00', endTime: '17:00', hadBreak: false }],
  })),
  ...overrides,
});

describe('planWeekendFix', () => {
  it('puts the weekend hours on the free Saturdays and Sundays and shortens the weekdays evenly', () => {
    const plan = planWeekendFix(payslip, makeCheck(), rates);
    expect(plan.add.map((a) => [a.date, a.startTime, a.endTime])).toEqual([
      ['2025-09-20', '09:00', '14:00'],
      ['2025-09-21', '09:00', '14:00'],
      ['2025-09-27', '09:00', '14:00'],
      ['2025-09-28', '09:00', '14:00'],
    ]);
    expect(plan.shorten).toHaveLength(10);
    expect(plan.shorten.every((s) => s.minutes === 120 && s.endTime === '15:00')).toBe(true);
    // Total hours stay the payslip's
    const added = plan.add.reduce((sum, a) => sum + a.minutes, 0);
    const removed = plan.shorten.reduce((sum, s) => sum + s.minutes, 0);
    expect(added - removed).toBe(0);
  });

  it('only adds when the shifts are short of the payslip by those hours', () => {
    const plan = planWeekendFix(payslip, makeCheck({ paid: { hours: 100 } }), rates);
    expect(plan.add).toHaveLength(4);
    expect(plan.shorten).toEqual([]);
  });

  it('keeps the leftover quarters at the end of the period', () => {
    const plan = planWeekendFix(payslip, makeCheck(), { hours: { saturday: 10.25, sunday: 10 } });
    const removed = plan.shorten.reduce((sum, s) => sum + s.minutes, 0);
    expect(removed).toBe(20.25 * 60);
    expect(plan.shorten.find((s) => s.date === '2025-09-26').minutes).toBe(135);
    expect(plan.shorten.find((s) => s.date === '2025-09-15').minutes).toBe(120);
  });

  it('passes what a short shift cannot take on to the others', () => {
    const check = makeCheck();
    check.days[0].shifts[0].endTime = '11:00'; // 2 h: can lose only 1 h
    check.expected.hours = 74;
    check.paid.hours = 74;
    const plan = planWeekendFix(payslip, check, rates);
    const removed = plan.shorten.reduce((sum, s) => sum + s.minutes, 0);
    expect(removed).toBe(20 * 60);
    expect(plan.shorten.find((s) => s.date === '2025-09-15').endTime).toBe('10:00');
  });

  it('gives no plan when the weekend already has the hours, a weekend day is taken or the job is unknown', () => {
    expect(planWeekendFix(payslip, makeCheck({ weekendHours: { saturday: 10, sunday: 10 } }), rates)).toBeNull();
    expect(planWeekendFix(payslip, makeCheck({ workId: null }), rates)).toBeNull();
    const check = makeCheck();
    ['2025-09-20', '2025-09-21', '2025-09-27', '2025-09-28'].forEach((date) => check.days.push({ date, hours: 0.1, shifts: [] }));
    expect(planWeekendFix(payslip, check, rates)).toBeNull();
  });

  it('gives no plan when the weekdays cannot lose that many hours', () => {
    const check = makeCheck({ paid: { hours: 15 }, expected: { hours: 15 } });
    check.days = check.days.slice(0, 1).map((d) => ({ ...d, shifts: [{ ...d.shifts[0], endTime: '10:00' }] }));
    expect(planWeekendFix(payslip, check, rates)).toBeNull();
  });
});

describe('weekendPlanChanges', () => {
  it('turns the plan into new shifts and edits of the shortened ones', () => {
    const plan = planWeekendFix(payslip, makeCheck(), rates);
    const { newShifts, edits } = weekendPlanChanges(plan, 'w1');
    expect(newShifts[0]).toMatchObject({ workId: 'w1', startDate: '2025-09-20', startTime: '09:00', endTime: '14:00', createdWith: 'payslip' });
    expect(edits[0]).toEqual({
      id: 's0',
      data: { workId: 'w1', startDate: '2025-09-15', startTime: '09:00', endTime: '15:00', hadBreak: false, crossesMidnight: false, endDate: '' },
    });
  });
});
