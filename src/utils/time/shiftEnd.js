// src/utils/time/shiftEnd.js
// End of a shift given only the clock time it finished at.

/**
 * A shift lasts under 24 hours, so "05:36" can only be one moment: the first
 * 05:36 after the start. The day never has to be asked.
 * @param {Date} start
 * @param {string} time - "HH:mm"
 * @returns {Date|null} null if the time is missing or is the start itself
 */
export const endFromTime = (start, time) => {
  const match = /^(\d{1,2}):(\d{2})/.exec(time || '');
  if (!match) return null;
  const [hours, minutes] = [Number(match[1]), Number(match[2])];
  if (hours === start.getHours() && minutes === start.getMinutes()) return null;
  const end = new Date(start);
  // Keeps the start's seconds, so 21:36:40 → 05:36 is 8 h, not 7 h 59
  end.setHours(hours, minutes);
  if (end <= start) end.setDate(end.getDate() + 1);
  return end;
};

/** Local "HH:mm" of a date, the format <input type="time"> uses. */
export const toTimeValue = (date) =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
