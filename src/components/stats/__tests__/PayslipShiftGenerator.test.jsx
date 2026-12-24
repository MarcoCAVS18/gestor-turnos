import { renderToStaticMarkup } from 'react-dom/server';
import i18n from '../../../i18n';
import PayslipShiftGenerator from '../PayslipShiftGenerator';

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
});
