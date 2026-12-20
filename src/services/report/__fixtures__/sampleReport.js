// A realistic report for the renderer tests: three months, two hourly jobs
// with weekend and night shifts, delivery and two payslips.
import { buildReport } from '../buildReport';

const dur = (s) => {
  const [sh, sm] = s.startTime.split(':').map(Number);
  const [eh, em] = s.endTime.split(':').map(Number);
  let m = eh * 60 + em - sh * 60 - sm;
  if (m < 0) m += 1440;
  return m / 60;
};
const calculatePayment = (s) => {
  const day = new Date(`${s.startDate}T12:00:00`).getDay();
  const hours = dur(s) - 0.5;
  const type = day === 6 ? 'saturday' : day === 0 ? 'sunday' : Number(s.startTime.slice(0, 2)) >= 20 ? 'night' : 'day';
  const rate = { saturday: 38.5, sunday: 46.2, night: 35.1, day: 30.8 }[type];
  const total = hours * rate;
  return {
    hours, total, totalWithDiscount: total * 0.81, appliedDiscount: 19,
    hoursBreakdown: { [type]: hours }, breakdown: { [type]: total },
    totalMinutesScheduled: dur(s) * 60, totalMinutesWorked: hours * 60,
  };
};

export const sampleReport = () => {
  const works = [
    { id: 'farm', type: 'regular', name: 'Sunrise Farm', baseRate: 30.8 },
    { id: 'bar', type: 'regular', name: 'The Corner Bar' },
  ];
  const deliveryWorks = [{ id: 'uber', type: 'delivery', name: 'Uber Eats', platform: 'Uber Eats' }];
  const shifts = [];
  const deliveryShifts = [];
  for (let d = new Date('2026-09-01T12:00:00'); d <= new Date('2026-11-30T12:00:00'); d.setDate(d.getDate() + 1)) {
    const key = d.toISOString().slice(0, 10);
    const wd = d.getDay();
    if (wd >= 1 && wd <= 5 && d.getDate() % 7 !== 3) shifts.push({ id: `f${key}`, type: 'regular', workId: 'farm', startDate: key, startTime: '07:00', endTime: '15:30', notes: d.getDate() === 15 ? 'Picking, row 12' : '' });
    if (wd === 6 || (wd === 5 && d.getDate() % 2)) shifts.push({ id: `b${key}`, type: 'regular', workId: 'bar', startDate: key, startTime: wd === 6 ? '17:00' : '20:00', endTime: wd === 6 ? '23:30' : '01:00' });
    if (wd === 0) deliveryShifts.push({ id: `u${key}`, workId: 'uber', startDate: key, startTime: '18:00', endTime: '21:30', baseEarnings: 70, totalEarnings: 88, tips: 18, orderCount: 9, kilometers: 31, fuelExpense: 9.5 });
  }
  const payslips = [
    { employer: 'Sunrise Farm', periodStart: '2026-11-02', periodEnd: '2026-11-08', hours: 40, gross: 1232, tax: 230 },
    { periodStart: '2026-11-09', periodEnd: '2026-11-15', hours: 32, gross: 985.6, tax: 180 },
  ];
  return buildReport({
    shifts, deliveryShifts, works, deliveryWorks, payslips, calculatePayment, now: new Date('2026-12-20T12:00:00'),
    period: { preset: 'custom', from: '2026-09-01', to: '2026-11-30' },
  });
};
