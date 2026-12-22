// date-holidays is loaded on demand (PERF-1): before that the service answers
// "no holiday"; after loadHolidays() it answers for real.
import { isHoliday, loadHolidays, holidaysLoaded, getAvailableRegions } from '../holidayService';

describe('holidayService (lazy)', () => {
  it('answers "no holiday" until date-holidays is loaded', () => {
    expect(holidaysLoaded()).toBe(false);
    expect(isHoliday(new Date(2026, 11, 25), 'AU')).toBe(false);
    expect(getAvailableRegions('AU')).toEqual([]);
  });

  it('knows the holidays once loaded', async () => {
    await loadHolidays();
    expect(holidaysLoaded()).toBe(true);
    expect(isHoliday(new Date(2026, 11, 25), 'AU')).toBe(true);
    expect(isHoliday(new Date(2026, 11, 23), 'AU')).toBe(false);
    expect(getAvailableRegions('AU').map((r) => r.code)).toContain('QLD');
  });
});
