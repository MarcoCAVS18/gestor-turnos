import { resolvePeriod, previousPeriod, getPeriodPresets, periodLength } from '../periods';

const now = new Date('2026-12-20T10:00:00'); // a Sunday

describe('report periods', () => {
  it('resolves the presets', () => {
    expect(resolvePeriod('thisWeek', { now })).toMatchObject({ from: '2026-12-14', to: '2026-12-20' });
    expect(resolvePeriod('lastWeek', { now })).toMatchObject({ from: '2026-12-07', to: '2026-12-13' });
    expect(resolvePeriod('thisMonth', { now })).toMatchObject({ from: '2026-12-01', to: '2026-12-31' });
    expect(resolvePeriod('lastMonth', { now })).toMatchObject({ from: '2026-11-01', to: '2026-11-30' });
    expect(resolvePeriod('thisFinancialYear', { now })).toMatchObject({ from: '2026-07-01', to: '2027-06-30' });
    expect(resolvePeriod('lastFinancialYear', { now: new Date('2026-03-01T10:00:00') })).toMatchObject({ from: '2024-07-01', to: '2025-06-30' });
    expect(resolvePeriod('all', { now, firstDate: '2025-02-03' })).toMatchObject({ from: '2025-02-03', to: '2026-12-20' });
    expect(resolvePeriod('custom', { now, from: '2026-12-10', to: '2026-12-01' })).toMatchObject({ from: '2026-12-01', to: '2026-12-10' });
    expect(resolvePeriod('custom', { now, from: '2026-12-10' })).toBeNull();
  });

  it('offers financial years only in Australia', () => {
    expect(getPeriodPresets('AU')).toContain('thisFinancialYear');
    expect(getPeriodPresets('ES')).not.toContain('thisFinancialYear');
  });

  it('compares with the period right before', () => {
    expect(previousPeriod({ from: '2026-03-01', to: '2026-03-31' })).toEqual({ from: '2026-02-01', to: '2026-02-28' });
    expect(previousPeriod({ from: '2026-07-01', to: '2027-06-30' })).toEqual({ from: '2025-07-01', to: '2026-06-30' });
    expect(previousPeriod({ from: '2026-12-14', to: '2026-12-20' })).toEqual({ from: '2026-12-07', to: '2026-12-13' });
    expect(periodLength({ from: '2026-12-01', to: '2026-12-31' })).toBe(31);
  });
});
