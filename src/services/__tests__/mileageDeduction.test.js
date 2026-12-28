import { calculateMileageDeduction, taxYearOf } from '../mileageDeduction';

const shift = (date, kilometers, vehicle = 'car') => ({ date, startDate: date, kilometers, vehicle });
const run = (country, shifts, start = '2026-07-01', end = '2027-06-30', works = []) =>
  calculateMileageDeduction({ country, shifts, works, range: { start, end } });

describe('calculateMileageDeduction', () => {
  it('uses the rate in force on each date', () => {
    const r = run('AU', [shift('2026-06-30', 100), shift('2026-07-01', 100)], '2026-06-01');
    expect(r.amount).toBeCloseTo(88 + 91);
    expect(r.ratedKm).toBe(200);
  });

  it('Australia stops at 5,000 km a year', () => {
    const r = run('AU', [shift('2026-08-01', 4900), shift('2026-09-01', 300)]);
    expect(r.amount).toBeCloseTo(5000 * 0.91);
    expect(r).toMatchObject({ ratedKm: 5000, overCapKm: 200, capKm: 5000 });
  });

  it('the kilometres driven before the period use up the cap first', () => {
    const shifts = [shift('2026-12-20', 200), shift('2026-08-01', 4950)];
    const r = run('AU', shifts, '2026-12-01', '2026-12-31');
    expect(r.amount).toBeCloseTo(50 * 0.91);
    expect(r.overCapKm).toBe(150);
  });

  it('the cap starts over with the tax year', () => {
    const r = run('AU', [shift('2026-06-30', 6000), shift('2026-07-01', 1000)], '2026-07-01');
    expect(r.amount).toBeCloseTo(910);
    expect(r.overCapKm).toBe(0);
  });

  it('motorbikes and bikes have no flat rate in Australia', () => {
    const r = run('AU', [shift('2026-08-01', 60, 'motorbike'), shift('2026-08-02', 40, 'Bicycle')]);
    expect(r).toMatchObject({ amount: 0, ratedKm: 0, actualCostKm: 100 });
  });

  it('takes the vehicle from the job when the shift has none', () => {
    const s = { ...shift('2026-08-01', 100, ''), workId: 'w1' };
    expect(run('AU', [s], undefined, undefined, [{ id: 'w1', vehicle: 'Car' }]).amount).toBeCloseTo(91);
  });

  it('the UK pays less past 10,000 miles and has a motorcycle rate', () => {
    const miles = (n) => n * 1.609344;
    expect(run('UK', [shift('2026-08-01', miles(11000))]).amount).toBeCloseTo(10000 * 0.55 + 1000 * 0.25);
    expect(run('GB', [shift('2026-08-01', miles(100), 'motorbike')]).amount).toBeCloseTo(24);
    expect(run('GB', [shift('2026-04-05', miles(100))], '2026-01-01').amount).toBeCloseTo(45);
  });

  it('the US rate changed in the middle of 2026', () => {
    const r = run('US', [shift('2026-06-30', 1.609344 * 100), shift('2026-07-01', 1.609344 * 100)], '2026-01-01');
    expect(r.amount).toBeCloseTo(72.5 + 76);
  });

  it('Canada and Ireland claim actual costs', () => {
    expect(run('CA', [shift('2026-08-01', 100)])).toMatchObject({ amount: 0, actualCostKm: 100 });
    expect(run('IE', [shift('2026-08-01', 100)])).toMatchObject({ amount: 0, actualCostKm: 100 });
  });

  it('gives nothing for other countries, no kilometres, walking or shifts after the period', () => {
    expect(run('AR', [shift('2026-08-01', 100)])).toBeNull();
    expect(run(undefined, [shift('2026-08-01', 100)])).toBeNull();
    expect(run('AU', [shift('2026-08-01', 0), shift('2026-08-01', 5, 'on_foot')])).toBeNull();
    expect(run('AU', [shift('2026-08-01', 100)], '2026-07-01', '2026-07-31')).toBeNull();
  });

  it('taxYearOf', () => {
    expect(taxYearOf('2026-06-30', '07-01')).toBe(2025);
    expect(taxYearOf('2026-07-01', '07-01')).toBe(2026);
  });
});
