// src/utils/deliveryHourlyInsights.js
// What the "pay per hour" heatmap for delivery shows and recommends, from the
// weekly grid (calculateWeeklyHourlyDeliveryStats). Everything is by pay per
// hour (net of fuel), not by total earned: working more hours on a day must
// not make it look better paid. Slots and days with little data (less than
// MIN_HOURS worked) are shown but never recommended, so one short lucky
// shift can't become "your best moment".

export const MIN_HOURS = 1;

const PERIODS = [
  { key: 'morning', hours: [6, 7, 8, 9, 10, 11] },
  { key: 'afternoon', hours: [12, 13, 14, 15] },
  { key: 'evening', hours: [16, 17, 18, 19] },
  { key: 'night', hours: [20, 21, 22, 23, 0, 1, 2, 3, 4, 5] },
];

const rateOf = (profit, hours) => (hours > 0 ? profit / hours : 0);
// Higher rate first; on a tie, the one with more hours behind it
const better = (a, b) => (a.rate !== b.rate ? b.rate - a.rate : b.hours - a.hours);

/**
 * @param {Array<{ day: string, hourlyData: Array<{ hour, totalProfit, totalHours, averageProfitPerHour }> }>} grid
 * @returns {{
 *   hasData: boolean, totalHours: number, activeDays: number,
 *   minRate: number, maxRate: number,
 *   best: { day, hour, rate, hours } | null,
 *   bestDay: { day, rate, hours } | null, worstDay: { day, rate, hours } | null,
 *   bestPeriod: { key, rate, hours } | null,
 * }}
 */
export const summarizeHourlyGrid = (grid = []) => {
  const slots = [];
  grid.forEach(({ day, hourlyData }) => hourlyData.forEach((h) => {
    if (h.totalHours > 0) slots.push({ day, hour: h.hour, rate: rateOf(h.totalProfit, h.totalHours), hours: h.totalHours });
  }));
  const rated = slots.filter((s) => s.hours >= MIN_HOURS);
  const rates = rated.map((s) => s.rate);

  const days = grid.map(({ day, hourlyData }) => {
    const profit = hourlyData.reduce((sum, h) => sum + (h.totalProfit || 0), 0);
    const hours = hourlyData.reduce((sum, h) => sum + (h.totalHours || 0), 0);
    return { day, rate: rateOf(profit, hours), hours };
  }).filter((d) => d.hours > 0);
  const ratedDays = days.filter((d) => d.hours >= MIN_HOURS).sort(better);

  const periods = PERIODS.map(({ key, hours: periodHours }) => {
    let profit = 0;
    let hours = 0;
    grid.forEach(({ hourlyData }) => hourlyData.forEach((h) => {
      if (periodHours.includes(h.hour)) {
        profit += h.totalProfit || 0;
        hours += h.totalHours || 0;
      }
    }));
    return { key, rate: rateOf(profit, hours), hours };
  }).filter((p) => p.hours >= MIN_HOURS).sort(better);

  return {
    hasData: slots.length > 0,
    totalHours: days.reduce((sum, d) => sum + d.hours, 0),
    activeDays: days.length,
    minRate: rates.length ? Math.min(...rates) : 0,
    maxRate: rates.length ? Math.max(...rates) : 0,
    best: rated.sort(better)[0] || null,
    bestDay: ratedDays[0] || null,
    worstDay: ratedDays.length > 1 ? ratedDays[ratedDays.length - 1] : null,
    bestPeriod: periods[0] || null,
  };
};

/**
 * How strong a slot's colour is, 0–1, by its pay per hour within the user's
 * range. null when the slot has no data; 'few' when it has too little to rate.
 */
export const slotLevel = ({ totalProfit, totalHours }, { minRate, maxRate }) => {
  if (!totalHours) return null;
  if (totalHours < MIN_HOURS) return 'few';
  if (maxRate <= minRate) return 0.6;
  return (rateOf(totalProfit, totalHours) - minRate) / (maxRate - minRate);
};
