import { buildReport } from '../buildReport';

const dur = (s) => {
  const [sh, sm] = s.startTime.split(':').map(Number);
  const [eh, em] = s.endTime.split(':').map(Number);
  return (eh * 60 + em - sh * 60 - sm) / 60;
};
// $30/h weekdays, $40/h Saturdays, 30 min unpaid break, 20% tax
const calculatePayment = (s) => {
  const hours = dur(s) - 0.5;
  const sat = new Date(`${s.startDate}T12:00:00`).getDay() === 6;
  const total = hours * (sat ? 40 : 30);
  return {
    hours, total, totalWithDiscount: total * 0.8, appliedDiscount: 20,
    hoursBreakdown: sat ? { saturday: hours } : { day: hours },
    breakdown: sat ? { saturday: total } : { day: total },
    totalMinutesScheduled: dur(s) * 60, totalMinutesWorked: hours * 60,
  };
};
const shift = (workId, startDate, startTime = '08:00', endTime = '16:30') => ({ id: `${workId}-${startDate}`, type: 'regular', workId, startDate, startTime, endTime });

const works = [{ id: 'farm', type: 'regular', name: 'Farm', baseRate: 30 }, { id: 'cafe', type: 'regular', name: 'Café' }];
const deliveryWorks = [{ id: 'uber', type: 'delivery', name: 'Uber Eats', platform: 'Uber Eats' }];
const shifts = [
  shift('farm', '2026-11-02'), shift('farm', '2026-11-03'), shift('farm', '2026-11-07'), // Mon, Tue, Sat
  shift('cafe', '2026-11-10', '10:00', '14:30'),
  shift('farm', '2026-10-27'), // previous month
  shift('farm', '2026-12-28'), // future
];
const deliveryShifts = [{ id: 'd1', workId: 'uber', startDate: '2026-11-05', startTime: '18:00', endTime: '22:00', baseEarnings: 80, totalEarnings: 100, tips: 20, orderCount: 10, kilometers: 40, fuelExpense: 12 }];
const payslips = [{ periodStart: '2026-11-02', periodEnd: '2026-11-08', hours: 24, gross: 760, tax: 150 }];
const now = new Date('2026-12-20T12:00:00');

const report = buildReport({
  shifts, deliveryShifts, works, deliveryWorks, payslips, calculatePayment, now,
  period: { preset: 'lastMonth', from: '2026-11-01', to: '2026-11-30' },
});

describe('buildReport', () => {
  it('lists the worked shifts of the period with paid hours and pay', () => {
    expect(report.shifts.map((r) => [r.date, r.workName, r.hours, r.gross])).toEqual([
      ['2026-11-02', 'Farm', 8, 240],
      ['2026-11-03', 'Farm', 8, 240],
      ['2026-11-05', 'Uber Eats', 4, 100],
      ['2026-11-07', 'Farm', 8, 320],
      ['2026-11-10', 'Café', 4, 120],
    ]);
    expect(report.shifts[0]).toMatchObject({ breakMinutes: 30, net: 192, deductions: 48, weekday: 'mon' });
    expect(report.shifts[2]).toMatchObject({ kind: 'delivery', orders: 10, tips: 20, fuel: 12, net: 88 });
  });

  it('adds up the period', () => {
    expect(report.summary).toMatchObject({ shifts: 5, days: 5, hours: 32, gross: 1020, taxWithheld: 184, fuel: 12, weekendHours: 8 });
    expect(report.summary.net).toBe(1020 - 184 - 12);
    expect(report.summary.perHour).toBe(31.88);
  });

  it('compares with the month before', () => {
    expect(report.comparison).toMatchObject({ from: '2026-10-01', to: '2026-10-31', gross: 240, shifts: 1 });
    expect(report.comparison.grossChange).toBe(325);
  });

  it('breaks it down by job, rate, week, weekday and platform', () => {
    expect(report.byWork.map((w) => [w.name, w.shifts, w.gross, w.share])).toEqual([
      ['Farm', 3, 800, 78.43], ['Café', 1, 120, 11.76], ['Uber Eats', 1, 100, 9.8],
    ]);
    expect(report.byRate).toEqual([
      { type: 'day', hours: 20, earnings: 600, avgRate: 30 },
      { type: 'saturday', hours: 8, earnings: 320, avgRate: 40 },
    ]);
    expect(report.byWeek.map((w) => [w.weekStart, w.shifts])).toEqual([['2026-11-02', 4], ['2026-11-09', 1]]);
    expect(report.byWeekday.find((d) => d.day === 'sat')).toMatchObject({ shifts: 1, gross: 320 });
    expect(report.delivery).toMatchObject({ orders: 10, perOrder: 10, net: 88, perHour: 22, byPlatform: [expect.objectContaining({ platform: 'Uber Eats' })] });
  });

  it('checks payslips against the shifts of their job', () => {
    expect(report.payslips).toEqual([expect.objectContaining({
      workName: 'Farm', payslipHours: 24, oraryHours: 24, payslipGross: 760, oraryGross: 800, grossDiff: -40,
    })]);
  });

  it('can cover only some jobs and counts what is still rostered', () => {
    const farmOnly = buildReport({ shifts, works, calculatePayment, now, workIds: ['farm'], period: { from: '2026-12-01', to: '2026-12-31' } });
    expect(farmOnly.empty).toBe(true);
    expect(farmOnly.scheduled).toBe(1);
    expect(farmOnly.jobs).toEqual(['Farm']);
  });
});
