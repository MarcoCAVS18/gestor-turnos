// No Testing Library in this project: React's own act + createRoot
/* eslint-disable testing-library/no-unnecessary-act */
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import i18n from '../../../i18n';
import PayslipWeekendFix from '../PayslipWeekendFix';

jest.mock('../../../hooks/useThemeColors', () => ({
  useThemeColors: () => ({ primary: '#EC4899', primaryText: '#BE185D', transparent10: '#FCE7F3' }),
}));

global.IS_REACT_ACT_ENVIRONMENT = true;

const plan = {
  weekendMinutes: 600,
  add: [
    { date: '2025-09-20', startTime: '09:00', endTime: '14:00', minutes: 300, crossesMidnight: false },
    { date: '2025-09-21', startTime: '09:00', endTime: '14:00', minutes: 300, crossesMidnight: false },
  ],
  shorten: [
    { shift: { id: 's1', startTime: '09:00', endTime: '17:00' }, date: '2025-09-26', minutes: 600, endTime: '15:00', crossesMidnight: false },
  ],
};

const clickText = async (text) => {
  const el = [...document.querySelectorAll('button')].find((b) => b.textContent.includes(text));
  if (!el) throw new Error(`No button "${text}"`);
  await act(async () => { el.click(); });
};

describe('PayslipWeekendFix', () => {
  let host;
  let root;
  beforeAll(() => i18n.changeLanguage('es'));
  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('shows the plan before saving and saves only on confirm', async () => {
    const onApply = jest.fn().mockResolvedValue();
    await act(async () => { root.render(<PayslipWeekendFix fix={{ plan, applying: false, onApply }} />); });

    await clickText('Ajustar al recibo');
    const modal = document.body.textContent;
    expect(modal).toContain('Turnos nuevos');
    expect(modal).toContain('09:00–14:00');
    expect(modal).toContain('Turnos más cortos');
    expect(modal).toContain('15:00');
    expect(onApply).not.toHaveBeenCalled();

    await clickText('Ajustar turnos');
    expect(onApply).toHaveBeenCalledTimes(1);
  });

  it('says so when saving fails', async () => {
    const onApply = jest.fn().mockRejectedValue(new Error('offline'));
    await act(async () => { root.render(<PayslipWeekendFix fix={{ plan, applying: false, onApply }} />); });
    await clickText('Ajustar al recibo');
    await clickText('Ajustar turnos');
    expect(document.body.textContent).toContain('No se pudieron guardar los cambios');
  });

  it('renders nothing without a plan', async () => {
    await act(async () => { root.render(<PayslipWeekendFix fix={null} />); });
    expect(host.innerHTML).toBe('');
  });
});
