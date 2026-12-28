import { buildVisaDossier } from '../buildDossier';

const hours = (s) => {
  const [sh, sm] = s.startTime.split(':').map(Number);
  const [eh, em] = s.endTime.split(':').map(Number);
  return (eh * 60 + em - sh * 60 - sm) / 60;
};
const shift = (workId, date, startTime = '08:00', endTime = '16:00') => ({ type: 'regular', workId, startDate: date, startTime, endTime });

const works = [
  { id: 'farm', type: 'regular', name: 'Sunrise Farm', australia88Eligible: true, australia88Postcode: '4870', australia88Industry: 'plantAnimal', australia88Abn: '51824753556', australia88BusinessName: 'Sunrise Farms Pty Ltd' },
  { id: 'pack', type: 'regular', name: 'Packing shed', australia88Eligible: true }, // no postcode yet
  { id: 'bar', type: 'regular', name: 'City bar', australia88Eligible: true, australia88Postcode: '2000', australia88Industry: 'tourism' },
  { id: 'cafe', type: 'regular', name: 'City café', australia88Eligible: false },
  { id: 'uber', type: 'delivery', name: 'Uber Eats', australia88Eligible: true },
];
const now = new Date('2026-12-20T12:00:00');

describe('buildVisaDossier', () => {
  // Mon 2026-11-02 to Fri 2026-11-06 full time at the farm (7 days), then a
  // Saturday at the packing shed in the same week, and one day the week after.
  const shifts = [
    ...['02', '03', '04', '05', '06'].map((d) => shift('farm', `2026-11-${d}`)),
    shift('pack', '2026-11-07', '08:00', '12:00'),
    shift('farm', '2026-11-10'),
    shift('cafe', '2026-11-11'),
    shift('bar', '2026-11-12'),
    { type: 'delivery', workId: 'uber', startDate: '2026-11-03', startTime: '18:00', endTime: '22:00' },
    shift('farm', '2027-01-05'), // future: rostered, not worked
  ];
  const payslips = [
    { employer: 'Sunrise Farms Pty Ltd', periodStart: '2026-11-02', periodEnd: '2026-11-08', hours: 40, gross: 1200 },
    { employer: 'Somewhere else', periodStart: '2026-01-01', periodEnd: '2026-01-07', hours: 10, gross: 300 },
  ];

  const dossier = buildVisaDossier({ shifts, works, payslips, year: 1, goal: 88, manualDays: 3, subclass: '417', getShiftHours: hours, now });

  it('counts the days like the tracker and adds the declared ones', () => {
    expect(dossier.appDays).toBe(8.4);
    expect(dossier.totalDays).toBe(11.4);
    expect(dossier.firstDate).toBe('2026-11-02');
    expect(dossier.lastDate).toBe('2026-11-10');
  });

  it('includes only jobs verified as specified work', () => {
    expect(dossier.employers.map((e) => [e.name, e.daysWorked, e.hours])).toEqual([['Sunrise Farm', 6, 48]]);
    expect(dossier.employers[0]).toMatchObject({ abn: '51824753556', postcode: '4870', check: [{ subclass: '417', result: 'yes' }] });
  });

  it('gives a week by week table with a running total', () => {
    expect(dossier.weeks).toEqual([
      expect.objectContaining({ weekStart: '2026-11-02', weekEnd: '2026-11-08', employers: ['Sunrise Farms Pty Ltd'], visaDays: 7, runningTotal: 7 }),
      expect.objectContaining({ weekStart: '2026-11-09', employers: ['Sunrise Farms Pty Ltd'], visaDays: 1.4, runningTotal: 8.4 }),
    ]);
  });

  it('lists every counted shift in order, with its times and employer', () => {
    expect(dossier.shifts).toHaveLength(6);
    expect(dossier.shifts[0]).toEqual({
      date: '2026-11-02', startTime: '08:00', endTime: '16:00', endsNextDay: false,
      employer: 'Sunrise Farms Pty Ltd', postcode: '4870', hours: 8,
    });
    expect(dossier.shifts.reduce((sum, s) => sum + s.hours, 0)).toBe(dossier.employers[0].hours);
  });

  it('orders two shifts on one date by start time and flags the overnight one', () => {
    const { shifts: rows } = buildVisaDossier({
      shifts: [shift('farm', '2026-11-02', '22:00', '02:00'), shift('farm', '2026-11-02', '08:00', '12:00')],
      works, goal: 88, subclass: '417', getShiftHours: () => 4, now,
    });
    expect(rows.map((s) => [s.startTime, s.endsNextDay])).toEqual([['08:00', false], ['22:00', true]]);
  });

  it('keeps only overlapping payslips, matched by name, and says what was left out', () => {
    expect(dossier.payslips).toEqual([expect.objectContaining({ employer: 'Sunrise Farms Pty Ltd', workId: 'farm' })]);
    expect(dossier.warnings).toEqual([
      { code: 'notCounting', employers: ['City bar'] },
      { code: 'missingLocation', employers: ['Packing shed'] },
      { code: 'manualDays', days: 3 },
    ]);
  });

  it('splits years at the year 2 start date', () => {
    const y2 = buildVisaDossier({ shifts, works, year: 2, year2StartDate: '2026-11-09', goal: 179, getShiftHours: hours, now });
    expect(y2.weeks.map((w) => w.weekStart)).toEqual(['2026-11-09']);
    const y1 = buildVisaDossier({ shifts, works, year: 1, year2StartDate: '2026-11-09', goal: 88, getShiftHours: hours, now });
    expect(y1.appDays).toBe(7);
  });
});
