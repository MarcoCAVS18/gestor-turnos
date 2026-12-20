import { calculateWeeklyHourlyDeliveryStats } from '../../services/calculationService';
import { summarizeHourlyGrid, slotLevel } from '../deliveryHourlyInsights';

const shift = (startDate, startTime, endTime, baseEarnings, fuelExpense) => ({
  type: 'delivery', startDate, startTime, endTime, baseEarnings, tips: 0, totalEarnings: baseEarnings, fuelExpense,
});

// 4 Fridays 18–22 at $27.50/h net, 1 Sunday 17:30–21:00 at $28.57/h,
// and one 20-minute Tuesday lunch at $45/h
const grid = calculateWeeklyHourlyDeliveryStats([
  ...['2026-11-06', '2026-11-13', '2026-11-20', '2026-11-27'].map((d) => shift(d, '18:00', '22:00', 125, 15)),
  shift('2026-11-08', '17:30', '21:00', 110, 10),
  shift('2026-11-10', '12:00', '12:20', 15, 0),
]);
const summary = summarizeHourlyGrid(grid);

describe('delivery pay per hour', () => {
  it('never recommends a slot with less than an hour of data', () => {
    expect(summary.best).toMatchObject({ day: 'Sunday', hour: 18 });
    expect(summary.best.rate).toBeCloseTo(28.57, 2);
  });

  it('ranks days by pay per hour, not by how much was worked', () => {
    expect(summary.bestDay.day).toBe('Sunday');
    expect(summary.worstDay.day).toBe('Friday');
    expect(summary.bestPeriod.key).toBe('evening'); // 16–19h: $27.76/h vs $27.62/h at night
  });

  it('colours slots by pay per hour and marks the ones with little data', () => {
    const cell = (day, hour) => grid.find((d) => d.day === day).hourlyData[hour];
    expect(slotLevel(cell('Tuesday', 12), summary)).toBe('few');
    expect(slotLevel(cell('Friday', 18), summary)).toBe(0);
    expect(slotLevel(cell('Sunday', 18), summary)).toBe(1);
    expect(slotLevel(cell('Monday', 9), summary)).toBeNull();
    expect(summary).toMatchObject({ hasData: true, activeDays: 3 });
  });
});
