import { matchPayslipWork } from '../payslipMatch';

const works = [
  { id: 'farm', name: 'Sunrise Farm', australia88BusinessName: 'Sunrise Farms Pty Ltd' },
  { id: 'cafe', name: 'Café Luna' },
];
const shifts = [
  { workId: 'farm', startDate: '2026-11-03' },
  { workId: 'cafe', startDate: '2026-11-12' },
  { workId: 'farm', startDate: '2026-11-13' },
];

describe('matchPayslipWork', () => {
  it('matches the employer name, legal or not, ignoring case and accents', () => {
    expect(matchPayslipWork({ employer: 'SUNRISE FARMS PTY. LTD' }, works, shifts)).toBe('farm');
    expect(matchPayslipWork({ employer: 'cafe luna' }, works, shifts)).toBe('cafe');
  });

  it('without a name, uses the only job worked in the pay period', () => {
    expect(matchPayslipWork({ periodStart: '2026-11-02', periodEnd: '2026-11-08' }, works, shifts)).toBe('farm');
    expect(matchPayslipWork({ periodStart: '2026-11-09', periodEnd: '2026-11-15' }, works, shifts)).toBeNull();
    expect(matchPayslipWork({ employer: 'Someone else', periodStart: '2026-12-01', periodEnd: '2026-12-07' }, works, shifts)).toBeNull();
  });
});
