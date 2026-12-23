// src/utils/calendarUtils.js
// Small date helpers for the calendar grid.

import { toLocalDateKey } from './time';

/**
 * Creates a local date avoiding timezone issues
 */
export const createLocalDate = (year, month, day) => new Date(year, month, day);

/**
 * Converts a local date to ISO string (YYYY-MM-DD)
 */
export const localDateToISO = (date) => toLocalDateKey(date);

/**
 * Checks if a date is today
 */
export const dateIsToday = (date, currentDate) => {
  return date.getDate() === currentDate.getDate() &&
         date.getMonth() === currentDate.getMonth() &&
         date.getFullYear() === currentDate.getFullYear();
};
