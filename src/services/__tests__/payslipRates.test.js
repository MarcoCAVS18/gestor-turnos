// src/services/__tests__/payslipRates.test.js
import { getPayslipRates, getRateChanges, applyRateChanges, getOfferedRates, newJobRates } from '../payslipRates';

// Compass Group fortnight (see payslipCompass.test.js)
const COMPASS = {
  earnings: [
    { description: 'Ordinary Time - Casual', rate: 26.11, hours: 80, amount: 2088.8, kind: 'worked' },
    { description: 'Casual Loading (25%)', rate: 6.5275, hours: 60, amount: 391.65, kind: 'penalty' },
    { description: 'Casual Late Work Penalty', rate: 2.32, hours: 12.5, amount: 29, kind: 'penalty' },
    { description: 'Casual Sat Penalty (50%)', rate: 13.055, hours: 10, amount: 130.55, kind: 'penalty' },
    { description: 'Casual Sun Penalty (75%)', rate: 19.5825, hours: 10, amount: 195.82, kind: 'penalty' },
    { description: 'Casual Laundry Allowance', rate: 2.07, hours: 8, amount: 16.56, kind: 'other' },
  ],
};

describe('getPayslipRates', () => {
  it('builds every slot from the ordinary rate and the penalty lines', () => {
    const r = getPayslipRates(COMPASS);
    expect(r.base).toBe(26.11);
    expect(r.rates).toEqual({
      day: 32.64, // + 25% casual
      afternoon: 32.64,
      night: 34.96, // + $2.32 late work
      saturday: 39.17, // + 50%, loading not on weekends (60 h = 80 − 10 − 10)
      sunday: 45.69, // + 75%
      holidays: 32.64, // no public holiday line: same as a day
    });
    expect(r.hours).toEqual({ saturday: 10, sunday: 10, night: 12.5 });
  });

  it('adds the casual loading on weekends when its hours include them', () => {
    const earnings = COMPASS.earnings.map((row) => (row.description.startsWith('Casual Loading') ? { ...row, hours: 80, amount: 522.2 } : row));
    expect(getPayslipRates({ earnings }).rates.saturday).toBe(45.69); // 26.11 × (1 + 0.5 + 0.25)
  });

  it('reads full weekend and holiday rates written as their own rows', () => {
    const r = getPayslipRates({
      earnings: [
        { description: 'Ordinary', rate: 25.85, hours: 30.4, amount: 785.84, kind: 'worked' },
        { description: 'Saturday', rate: 32.31, hours: 7.6, amount: 245.56, kind: 'worked' },
        { description: 'Public Holiday', rate: 58.16, hours: 7.6, amount: 442.02, kind: 'worked' },
      ],
    });
    expect(r.rates).toMatchObject({ day: 25.85, saturday: 32.31, sunday: 25.85, holidays: 58.16 });
  });

  it('has nothing to offer without an ordinary row', () => {
    expect(getPayslipRates({ earnings: [] })).toBeNull();
    expect(getPayslipRates({})).toBeNull();
  });
});

describe('getRateChanges', () => {
  const flat = { id: 'w', name: 'Compass Group', baseRate: 26.11, rates: { day: 26.11, afternoon: 26.11, night: 26.11, saturday: 26.11, sunday: 26.11, holidays: 26.11 } };

  it('offers only the slots the payslip shows evidence for', () => {
    const changes = getRateChanges(flat, getPayslipRates(COMPASS));
    expect(changes.map((c) => [c.slot, c.current, c.suggested])).toEqual([
      ['day', 26.11, 32.64],
      ['afternoon', 26.11, 32.64],
      ['night', 26.11, 34.96],
      ['saturday', 26.11, 39.17],
      ['sunday', 26.11, 45.69],
    ]);
  });

  it('offers nothing when the job already has them', () => {
    const r = getPayslipRates(COMPASS);
    const work = applyRateChanges(flat, getRateChanges(flat, r));
    expect(getRateChanges(work, r)).toEqual([]);
    expect(work.rates.holidays).toBe(26.11); // untouched: no holiday line
  });
});

describe('rates for a new job', () => {
  it('offers the day rate and every slot the payslip has a line for', () => {
    const offered = getOfferedRates(getPayslipRates(COMPASS)).map((o) => o.slot);
    expect(offered).toEqual(['day', 'afternoon', 'night', 'saturday', 'sunday']);
  });

  it('uses the derived rates when accepted, the ordinary rate everywhere otherwise', () => {
    const r = getPayslipRates(COMPASS);
    expect(newJobRates(r, true)).toEqual({ baseRate: 32.64, rates: r.rates });
    const flat = newJobRates(r, false);
    expect(flat.baseRate).toBe(26.11);
    expect(Object.values(flat.rates).every((v) => v === 26.11)).toBe(true);
    expect(newJobRates(null, true)).toEqual({});
  });
});
