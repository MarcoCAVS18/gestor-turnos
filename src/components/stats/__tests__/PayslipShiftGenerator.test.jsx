import { renderToStaticMarkup } from 'react-dom/server';
import i18n from '../../../i18n';
import PayslipShiftGenerator, { defaultPattern } from '../PayslipShiftGenerator';

jest.mock('../../../hooks/useThemeColors', () => ({
  useThemeColors: () => ({ primary: '#EC4899', primaryText: '#BE185D', transparent10: '#FCE7F3' }),
}));

const periods = [{ periodStart: '2025-09-15', periodEnd: '2025-09-28', hours: 80, gross: 2852.38 }];

describe('PayslipShiftGenerator', () => {
  beforeAll(() => i18n.changeLanguage('es'));

  it('with no job, goes straight to the new job, named after the employer', () => {
    const view = renderToStaticMarkup(
      <PayslipShiftGenerator periods={periods} works={[]} suggestedWorkName="Compass Group" estimatedRateLabel="$26.11" />
    );
    expect(view).not.toContain('<select');
    expect(view).toContain('Trabajo nuevo');
    expect(view).toContain('value="Compass Group"');
  });

  it('with jobs, lets the user pick one or create another', () => {
    const view = renderToStaticMarkup(
      <PayslipShiftGenerator periods={periods} works={[{ id: 'w1', name: 'YHA' }]} suggestedWorkName="Compass Group" />
    );
    expect(view).toContain('<select');
    expect(view).toContain('YHA');
  });

  it('a new job comes with the payslip rates, checked', () => {
    const payslipRates = {
      base: 26.11,
      rates: { day: 32.64, afternoon: 32.64, night: 34.96, saturday: 39.17, sunday: 45.69, holidays: 32.64 },
      sources: { day: ['o', 'c'], afternoon: ['o', 'c'], night: ['o', 'c', 'l'], saturday: ['o', 's'], sunday: ['o', 's'], holidays: ['o'] },
      hours: { saturday: 10, sunday: 10, night: 12.5 },
    };
    const view = renderToStaticMarkup(
      <PayslipShiftGenerator periods={periods} works={[]} payslipRates={payslipRates} formatMoney={(n) => `$${n}`} />
    );
    expect(view).toContain('Usar las tarifas del recibo');
    expect(view).toContain('$39.17');
    expect(view).toContain('checked=""');
    expect(view).toContain('value="14:45"');
  });
});

describe('defaultPattern', () => {
  const period = { periodStart: '2025-09-15', periodEnd: '2025-09-28', hours: 80 };

  it('adds the weekend when the payslip paid weekend hours, hours per day from the total', () => {
    const p = defaultPattern({ period, payslipRates: { hours: { saturday: 10, sunday: 10, night: 0 } } });
    expect(p.days).toEqual([1, 2, 3, 4, 5, 6, 0]);
    // 80 h over 14 days ≈ 5.75 h
    expect(p).toMatchObject({ startTime: '09:00', endTime: '14:45' });
  });

  it('weekdays only without weekend lines: 80 h over 10 days = 9 to 5', () => {
    const p = defaultPattern({ period, payslipRates: null });
    expect(p.days).toEqual([1, 2, 3, 4, 5]);
    expect(p.endTime).toBe('17:00');
  });
});
