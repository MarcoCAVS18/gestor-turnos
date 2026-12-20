import {
  parseCsv, guessMapping, parseDate, guessDateFormat, parseTime, parseBreak, unknownJobNames, buildShifts,
} from '../parse';

describe('parseCsv', () => {
  it('reads quoted cells, semicolons, BOM and blank lines', () => {
    const { headers, rows } = parseCsv('﻿Fecha;Inicio;Notas\r\n05/01/2026;9:00;"Turno ""largo""; con coma"\r\n\r\n06/01/2026;10:00;\n');
    expect(headers).toEqual(['Fecha', 'Inicio', 'Notas']);
    expect(rows).toEqual([['05/01/2026', '9:00', 'Turno "largo"; con coma'], ['06/01/2026', '10:00', '']]);
  });

  it('honours an Excel sep= line', () => {
    expect(parseCsv('sep=,\na;b\n1;2').rows).toEqual([['1;2']]);
  });
});

describe('guessMapping', () => {
  it('recognises Orary\'s own export', () => {
    const headers = ['date', 'startDate', 'endDate', 'startTime', 'endTime', 'workName', 'type', 'breakMinutes', 'notes'];
    expect(guessMapping(headers)).toEqual({ date: 0, startTime: 3, endTime: 4, breakMinutes: 7, job: 5, notes: 8 });
  });

  it('recognises Spanish and French headers', () => {
    expect(guessMapping(['Día', 'Hora inicio', 'Hora fin', 'Descanso', 'Trabajo'])).toMatchObject({ date: 0, startTime: 1, endTime: 2, breakMinutes: 3, job: 4 });
    expect(guessMapping(['Date', 'Début', 'Fin', 'Employeur'])).toMatchObject({ date: 0, startTime: 1, endTime: 2, job: 3, notes: null });
  });
});

describe('dates', () => {
  it('parses each format and rejects impossible dates', () => {
    expect(parseDate('2026-01-05')).toBe('2026-01-05');
    expect(parseDate('2026-01-05T09:00:00Z')).toBe('2026-01-05');
    expect(parseDate('5/1/26', 'dmy')).toBe('2026-01-05');
    expect(parseDate('1/5/2026', 'mdy')).toBe('2026-01-05');
    expect(parseDate('31.12.2026', 'dmy')).toBe('2026-12-31');
    expect(parseDate('31/02/2026', 'dmy')).toBeNull();
    expect(parseDate('hello')).toBeNull();
  });

  it('guesses the format from the values', () => {
    expect(guessDateFormat(['2026-01-05', '2026-01-06'])).toBe('ymd');
    expect(guessDateFormat(['05/01/2026', '25/01/2026'], 'mdy')).toBe('dmy');
    expect(guessDateFormat(['01/05/2026', '01/25/2026'])).toBe('mdy');
    expect(guessDateFormat(['01/02/2026'], 'mdy')).toBe('mdy');
  });
});

describe('parseTime', () => {
  it.each([
    ['9', '09:00'], ['9:30', '09:30'], ['09:30:00', '09:30'], ['9h30', '09:30'], ['21.15', '21:15'],
    ['9:30 pm', '21:30'], ['12am', '00:00'], ['12:15 PM', '12:15'], ['0.375', '09:00'],
    ['2026-01-05 17:45', '17:45'], ['24:00', '00:00'],
  ])('%s → %s', (input, expected) => expect(parseTime(input)).toBe(expected));

  it.each(['', '25:00', '13pm', 'later'])('rejects %p', (input) => expect(parseTime(input)).toBeNull());
});

describe('parseBreak', () => {
  it('reads minutes, h:mm and decimal hours', () => {
    expect(parseBreak('30')).toBe(30);
    expect(parseBreak('30 min')).toBe(30);
    expect(parseBreak('0:45')).toBe(45);
    expect(parseBreak('0.5')).toBe(30);
    expect(parseBreak('1,5')).toBe(90);
    expect(parseBreak('')).toBeNull();
  });
});

describe('buildShifts', () => {
  const works = [{ id: 'w1', name: 'Café Luna' }, { id: 'w2', name: 'Farm' }];
  const mapping = { date: 0, startTime: 1, endTime: 2, breakMinutes: 3, job: 4, notes: 5 };
  const rows = [
    ['05/01/2026', '9:00', '17:00', '30', 'cafe luna', 'opening'],
    ['06/01/2026', '22:00', '6:00', '', 'Farm', ''],
    ['07/01/2026', '9:00', '9:00', '', 'Farm', ''],
    ['32/01/2026', '9:00', '17:00', '', 'Farm', ''],
    ['08/01/2026', '9:00', '17:00', '', 'Bar Norte', ''],
    ['09/01/2026', '9:00', '17:00', '', 'Pub', ''],
    ['05/01/2026', '9:00', '17:00', '', 'Café Luna', ''],
  ];

  it('builds shifts, maps unknown jobs and skips what it cannot read', () => {
    const result = buildShifts({ rows, mapping, dateFormat: 'dmy', works, jobChoices: { 'Bar Norte': 'w1', Pub: '' } });
    expect(result.shifts).toEqual([
      { workId: 'w1', startDate: '2026-01-05', startTime: '09:00', endTime: '17:00', createdWith: 'import', hadBreak: true, breakMinutes: 30, notes: 'opening' },
      { workId: 'w2', startDate: '2026-01-06', startTime: '22:00', endTime: '06:00', createdWith: 'import' },
      { workId: 'w1', startDate: '2026-01-08', startTime: '09:00', endTime: '17:00', createdWith: 'import' },
    ]);
    expect(result.skipped).toEqual([{ row: 4, reason: 'time' }, { row: 5, reason: 'date' }, { row: 7, reason: 'job' }]);
    expect(result.duplicates).toBe(1);
  });

  it('uses the default job without a job column and skips shifts already logged', () => {
    const result = buildShifts({
      rows: [['2026-01-05', '9:00', '17:00'], ['2026-01-06', '9:00', '17:00']],
      mapping: { date: 0, startTime: 1, endTime: 2, breakMinutes: null, job: null, notes: null },
      dateFormat: 'ymd',
      works,
      defaultWorkId: 'w2',
      existingShifts: [{ workId: 'w2', startDate: '2026-01-05', startTime: '09:00' }],
    });
    expect(result.shifts).toHaveLength(1);
    expect(result.duplicates).toBe(1);
  });

  it('lists job names that need a choice', () => {
    expect(unknownJobNames(rows, 4, works)).toEqual([{ name: 'Bar Norte', count: 1 }, { name: 'Pub', count: 1 }]);
  });
});
