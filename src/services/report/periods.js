// src/services/report/periods.js
// Periods the Premium report can cover. Weeks run Monday to Sunday like the
// rest of the app; the financial year is Australia's (1 Jul – 30 Jun) and is
// offered only to users in Australia.

import { toLocalDateKey, addDaysToDateKey } from '../../utils/time';

export const PERIOD_PRESETS = ['thisWeek', 'lastWeek', 'thisMonth', 'lastMonth', 'thisFinancialYear', 'lastFinancialYear', 'thisYear', 'lastYear', 'all', 'custom'];
const AU_ONLY = new Set(['thisFinancialYear', 'lastFinancialYear']);

/** Presets to show for a country (financial years only for AU). */
export const getPeriodPresets = (country) => PERIOD_PRESETS.filter((p) => country === 'AU' || !AU_ONLY.has(p));

const monday = (date) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
};
const key = (y, m, d) => toLocalDateKey(new Date(y, m, d));

/**
 * @param {string} preset - one of PERIOD_PRESETS
 * @param {object} [p]
 * @param {Date} [p.now]
 * @param {string} [p.from] - YYYY-MM-DD, for 'custom'
 * @param {string} [p.to]   - YYYY-MM-DD, for 'custom'
 * @param {string|null} [p.firstDate] - first shift ever, for 'all'
 * @returns {{ preset: string, from: string, to: string } | null} null if the custom range is incomplete
 */
export const resolvePeriod = (preset, { now = new Date(), from, to, firstDate = null } = {}) => {
  const y = now.getFullYear();
  const m = now.getMonth();
  const today = toLocalDateKey(now);
  const fyStart = m >= 6 ? y : y - 1; // FY that contains today starts 1 Jul fyStart
  const week = toLocalDateKey(monday(now));
  const ranges = {
    thisWeek: [week, addDaysToDateKey(week, 6)],
    lastWeek: [addDaysToDateKey(week, -7), addDaysToDateKey(week, -1)],
    thisMonth: [key(y, m, 1), key(y, m + 1, 0)],
    lastMonth: [key(y, m - 1, 1), key(y, m, 0)],
    thisFinancialYear: [key(fyStart, 6, 1), key(fyStart + 1, 5, 30)],
    lastFinancialYear: [key(fyStart - 1, 6, 1), key(fyStart, 5, 30)],
    thisYear: [key(y, 0, 1), key(y, 11, 31)],
    lastYear: [key(y - 1, 0, 1), key(y - 1, 11, 31)],
    all: [firstDate || today, today],
  };
  if (preset === 'custom') {
    if (!from || !to) return null;
    return from <= to ? { preset, from, to } : { preset, from: to, to: from };
  }
  const range = ranges[preset];
  return range ? { preset, from: range[0], to: range[1] } : null;
};

/** Days in a period, both ends included. */
export const periodLength = ({ from, to }) =>
  Math.round((new Date(`${to}T12:00:00`) - new Date(`${from}T12:00:00`)) / 86400000) + 1;

/**
 * The period right before, for comparisons: the same number of whole months
 * when the period is whole months (a month, a year, a financial year),
 * otherwise the same number of days.
 */
export const previousPeriod = (period) => {
  const [fy, fm, fd] = period.from.split('-').map(Number);
  const [ty, tm, td] = period.to.split('-').map(Number);
  const wholeMonths = fd === 1 && td === new Date(ty, tm, 0).getDate();
  if (wholeMonths) {
    const months = (ty - fy) * 12 + (tm - fm) + 1;
    return { from: key(fy, fm - 1 - months, 1), to: key(fy, fm - 1, 0) };
  }
  const days = periodLength(period);
  return { from: addDaysToDateKey(period.from, -days), to: addDaysToDateKey(period.from, -1) };
};
