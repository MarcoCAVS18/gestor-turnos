import { shiftCrossesMidnight, resolveShiftEndDate, normalizeShiftDates, getLastLoggedShift, getDefaultWorkId, getSuggestedShiftTimes } from '../shiftUtils';

describe('shiftCrossesMidnight', () => {
  test('detects overnight shifts from the times', () => {
    expect(shiftCrossesMidnight({ startTime: '22:00', endTime: '02:00' })).toBe(true);
    expect(shiftCrossesMidnight({ startTime: '07:00', endTime: '15:30' })).toBe(false);
  });

  test('honours the explicit flag and tolerates missing times', () => {
    expect(shiftCrossesMidnight({ crossesMidnight: true, startTime: '09:00', endTime: '17:00' })).toBe(true);
    expect(shiftCrossesMidnight({ startTime: null, endTime: null })).toBe(false);
  });
});

describe('resolveShiftEndDate', () => {
  test('overnight shift ends the next local day', () => {
    expect(resolveShiftEndDate({ startDate: '2026-11-13' }, true)).toBe('2026-11-14');
    expect(resolveShiftEndDate({ startDate: '2026-12-31' }, true)).toBe('2027-01-01');
  });

  test('same-day shift ends on its start date', () => {
    expect(resolveShiftEndDate({ startDate: '2026-11-13' }, false)).toBe('2026-11-13');
  });

  test('keeps an explicit end date and falls back to the legacy `date` field', () => {
    expect(resolveShiftEndDate({ startDate: '2026-11-13', endDate: '2026-11-15' }, true)).toBe('2026-11-15');
    expect(resolveShiftEndDate({ date: '2026-11-13' }, true)).toBe('2026-11-14');
  });
});

describe('normalizeShiftDates', () => {
  test('repairs an overnight shift stored with endDate === startDate', () => {
    const stored = { id: 'a', startDate: '2026-11-13', endDate: '2026-11-13', startTime: '22:00', endTime: '02:00', crossesMidnight: true };
    expect(normalizeShiftDates(stored).endDate).toBe('2026-11-14');
  });

  test('repairs an overnight shift with no end date', () => {
    expect(normalizeShiftDates({ date: '2026-11-13', startTime: '23:00', endTime: '05:00' }).endDate).toBe('2026-11-14');
  });

  test('leaves correct shifts untouched (same object)', () => {
    const overnight = { startDate: '2026-11-13', endDate: '2026-11-14', startTime: '22:00', endTime: '02:00' };
    const day = { startDate: '2026-11-13', endDate: '2026-11-13', startTime: '07:00', endTime: '15:30' };
    const multiDay = { startDate: '2026-11-13', endDate: '2026-11-15', startTime: '09:00', endTime: '08:00', crossesMidnight: true };
    expect(normalizeShiftDates(overnight)).toBe(overnight);
    expect(normalizeShiftDates(day)).toBe(day);
    expect(normalizeShiftDates(multiDay)).toBe(multiDay);
  });
});

describe('isShiftCompleted', () => {
  const { isShiftCompleted } = require('../shiftUtils');
  const at = (key, hhmm) => { const d = new Date(`${key}T00:00:00`); const [h, m] = hhmm.split(':').map(Number); d.setHours(h, m, 0, 0); return d; };
  const shift = { startDate: '2026-11-17', startTime: '07:00', endTime: '15:30' };

  test('not completed before or during the shift, completed once it ends', () => {
    expect(isShiftCompleted(shift, at('2026-11-17', '06:00'))).toBe(false);
    expect(isShiftCompleted(shift, at('2026-11-17', '12:00'))).toBe(false);
    expect(isShiftCompleted(shift, at('2026-11-17', '15:30'))).toBe(true);
    expect(isShiftCompleted(shift, at('2026-11-18', '00:00'))).toBe(true);
  });

  test('overnight shift completes the next morning', () => {
    const night = { startDate: '2026-11-20', startTime: '22:00', endTime: '02:00' };
    expect(isShiftCompleted(night, at('2026-11-20', '23:59'))).toBe(false);
    expect(isShiftCompleted(night, at('2026-11-21', '01:59'))).toBe(false);
    expect(isShiftCompleted(night, at('2026-11-21', '02:00'))).toBe(true);
  });

  test('shift without times completes when its day ends; no date is never completed', () => {
    expect(isShiftCompleted({ date: '2026-11-17' }, at('2026-11-17', '23:00'))).toBe(false);
    expect(isShiftCompleted({ date: '2026-11-17' }, at('2026-11-18', '00:00'))).toBe(true);
    expect(isShiftCompleted({}, new Date())).toBe(false);
  });
});

describe('quick add defaults (F-5)', () => {
  const ts = (iso) => ({ toMillis: () => Date.parse(iso) });
  const works = [
    { id: 'farm' },
    { id: 'cafe' },
    { id: 'old', active: false },
  ];
  const shifts = [
    { workId: 'farm', startDate: '2026-12-20', startTime: '06:00', endTime: '14:00', createdAt: ts('2026-12-01T10:00:00Z') },
    { workId: 'cafe', startDate: '2026-12-08', startTime: '17:00', endTime: '22:30', hadBreak: false, breakMinutes: 0, createdAt: ts('2026-12-09T10:00:00Z') },
    { workId: 'old', startDate: '2026-12-09', startTime: '09:00', endTime: '17:00', createdAt: ts('2026-12-10T10:00:00Z') },
  ];

  test('preselects the job logged last, ignoring archived jobs and future dates', () => {
    expect(getDefaultWorkId(shifts, works)).toBe('cafe');
  });

  test('falls back to the only active job, else none', () => {
    expect(getDefaultWorkId([], [{ id: 'farm' }, { id: 'old', active: false }])).toBe('farm');
    expect(getDefaultWorkId([], works)).toBe('');
    expect(getDefaultWorkId([], [])).toBe('');
  });

  test('suggests the times and break of the last shift of that job', () => {
    expect(getSuggestedShiftTimes(shifts, 'cafe')).toEqual({ startTime: '17:00', endTime: '22:30', hadBreak: false, breakMinutes: 0 });
    expect(getSuggestedShiftTimes(shifts, 'farm')).toEqual({ startTime: '06:00', endTime: '14:00' });
  });

  test('no suggestion without a job or without timed shifts', () => {
    expect(getSuggestedShiftTimes(shifts, '')).toBeNull();
    expect(getSuggestedShiftTimes([{ workId: 'farm', date: '2026-12-01' }], 'farm')).toBeNull();
  });

  test('old shifts without createdAt are ordered by date and time', () => {
    const legacy = [
      { workId: 'farm', date: '2026-10-01', startTime: '07:00', endTime: '15:00' },
      { workId: 'farm', date: '2026-10-02', startTime: '08:00', endTime: '16:00' },
    ];
    expect(getLastLoggedShift(legacy).startTime).toBe('08:00');
  });
});

describe('groupShiftsByStartDate', () => {
  const { groupShiftsByStartDate } = require('../shiftUtils');
  it('keeps an overnight shift only on its start day', () => {
    const night = { id: 'n', startDate: '2026-12-21', endDate: '2026-12-22', startTime: '22:00', endTime: '06:00', crossesMidnight: true };
    const day = { id: 'd', startDate: '2026-12-22', startTime: '09:00', endTime: '17:00' };
    const out = groupShiftsByStartDate([night, day]);
    expect(out['2026-12-21']).toEqual([night]);
    expect(out['2026-12-22']).toEqual([day]);
  });
  it('accepts the legacy date field and skips shifts without a date', () => {
    const night = { id: 'n', date: '2026-12-21', startTime: '22:00', endTime: '06:00' };
    expect(groupShiftsByStartDate([night, { id: 'x' }])).toEqual({ '2026-12-21': [night] });
  });
});

describe('findOverlappingShift', () => {
  const { findOverlappingShift } = require('../shiftUtils');
  const saved = [
    { id: 'a', workId: 'w1', startDate: '2026-12-21', startTime: '07:00', endTime: '15:30' },
    { id: 'n', workId: 'w2', startDate: '2026-12-21', startTime: '22:00', endTime: '06:00' },
  ];
  it('finds a same-day overlap', () => {
    expect(findOverlappingShift({ startDate: '2026-12-21', startTime: '15:00', endTime: '18:00' }, saved)?.id).toBe('a');
  });
  it('ignores touching ends and the shift being edited', () => {
    expect(findOverlappingShift({ startDate: '2026-12-21', startTime: '15:30', endTime: '18:00' }, saved)).toBeNull();
    expect(findOverlappingShift(saved[0], saved, 'a')).toBeNull();
  });
  it('catches overlap with an overnight shift on the next morning', () => {
    expect(findOverlappingShift({ startDate: '2026-12-22', startTime: '05:00', endTime: '09:00' }, saved)?.id).toBe('n');
  });
  it('returns null while times are incomplete', () => {
    expect(findOverlappingShift({ startDate: '2026-12-21', startTime: '', endTime: '' }, saved)).toBeNull();
  });
});
