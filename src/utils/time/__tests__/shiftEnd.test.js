import { endFromTime, toTimeValue } from '../shiftEnd';

const start = new Date(2026, 11, 25, 21, 36, 40);

describe('endFromTime', () => {
  it('rolls over to the next day when the time is before the start', () => {
    expect(endFromTime(start, '05:36')).toEqual(new Date(2026, 11, 26, 5, 36, 40));
  });
  it('stays on the same day when the time is after the start', () => {
    expect(endFromTime(start, '23:10')).toEqual(new Date(2026, 11, 25, 23, 10, 40));
  });
  it('refuses the start time itself and an empty value', () => {
    expect(endFromTime(start, '21:36')).toBeNull();
    expect(endFromTime(start, '')).toBeNull();
  });
  it('round-trips with toTimeValue', () => {
    expect(toTimeValue(endFromTime(start, '05:06'))).toBe('05:06');
  });
});
