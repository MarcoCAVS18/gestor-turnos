import { toPlain, csvCell, shiftsToCsv } from '../format';

describe('toPlain', () => {
  it('turns Timestamps and Dates into ISO strings, deeply', () => {
    const ts = { toDate: () => new Date('2026-12-19T10:00:00Z') };
    expect(toPlain({ a: ts, b: [new Date('2026-01-01T00:00:00Z')], c: { d: 1, e: null } })).toEqual({
      a: '2026-12-19T10:00:00.000Z',
      b: ['2026-01-01T00:00:00.000Z'],
      c: { d: 1, e: null },
    });
  });
});

describe('csvCell', () => {
  it('quotes commas, quotes and newlines', () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell('two\nlines')).toBe('"two\nlines"');
  });
  it('neutralises formulas but keeps negative numbers', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
    expect(csvCell('@cmd')).toBe("'@cmd");
    expect(csvCell(-12.5)).toBe('-12.5');
  });
  it('writes objects as JSON and empty for null', () => {
    expect(csvCell(null)).toBe('');
    expect(csvCell({ a: 1 })).toBe('"{""a"":1}"');
  });
});

describe('shiftsToCsv', () => {
  it('sorts by date, adds the job name and puts the main columns first', () => {
    const csv = shiftsToCsv(
      [
        { id: 's2', userId: 'u', workId: 'w1', startDate: '2026-12-02', startTime: '09:00', endTime: '17:00', type: 'regular', notes: 'late' },
        { id: 's1', userId: 'u', workId: 'w2', startDate: '2026-12-01', startTime: '18:00', endTime: '22:00', type: 'delivery' },
      ],
      [{ id: 'w1', name: 'Cafe, Bondi' }, { id: 'w2', name: 'Uber Eats' }]
    );
    const lines = csv.replace(/^﻿/, '').trim().split('\r\n');
    expect(lines[0]).toBe('date,startDate,endDate,startTime,endTime,workName,type,notes,workId');
    expect(lines[1]).toBe(',2026-12-01,,18:00,22:00,Uber Eats,delivery,,w2');
    expect(lines[2]).toBe(',2026-12-02,,09:00,17:00,"Cafe, Bondi",regular,late,w1');
  });
});
