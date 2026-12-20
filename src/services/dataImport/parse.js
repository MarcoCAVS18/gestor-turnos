// src/services/dataImport/parse.js
// Pure helpers for "Import shifts from a spreadsheet": read a CSV, guess which
// column is which, parse dates/times/breaks in the usual spreadsheet formats
// and turn rows into shifts ready for addBulkShifts. No Firebase imports, so
// they are unit-tested on their own.

export const MAX_IMPORT_ROWS = 2000;

// Fields a column can be mapped to, in the order the form shows them
export const IMPORT_FIELDS = ['date', 'startTime', 'endTime', 'breakMinutes', 'job', 'notes'];
export const REQUIRED_FIELDS = ['date', 'startTime', 'endTime'];
export const DATE_FORMATS = ['ymd', 'dmy', 'mdy'];

const normalize = (text) => String(text ?? '')
  .toLowerCase()
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]/g, '');

// Header names people use, in en/es/fr (normalized). Orary's own export first.
const ALIASES = {
  date: ['date', 'startdate', 'day', 'workdate', 'shiftdate', 'fecha', 'dia', 'jour'],
  startTime: ['starttime', 'start', 'from', 'timein', 'in', 'begin', 'inicio', 'horainicio', 'entrada', 'desde', 'debut', 'heuredebut', 'arrivee'],
  endTime: ['endtime', 'end', 'finish', 'to', 'timeout', 'out', 'fin', 'horafin', 'salida', 'hasta', 'heurefin', 'depart'],
  breakMinutes: ['breakminutes', 'break', 'breakmin', 'breakmins', 'smoko', 'unpaidbreak', 'pause', 'pausa', 'descanso', 'pausemin'],
  job: ['workname', 'job', 'work', 'employer', 'workplace', 'company', 'trabajo', 'empleo', 'empleador', 'empresa', 'emploi', 'travail', 'employeur', 'entreprise'],
  notes: ['notes', 'note', 'comments', 'comment', 'notas', 'nota', 'comentarios', 'remarques', 'commentaire'],
};

/** Splits CSV text into rows of cells (RFC 4180, , ; or tab, BOM and "sep=" line aware). */
export const parseCsv = (input) => {
  let text = String(input ?? '').replace(/^﻿/, '');
  let delimiter = null;
  const sep = text.match(/^sep=(.)\r?\n/i);
  if (sep) {
    delimiter = sep[1];
    text = text.slice(sep[0].length);
  }
  if (!delimiter) {
    const firstLine = text.split(/\r?\n/, 1)[0].replace(/"[^"]*"/g, '');
    const [best, count] = [',', ';', '\t']
      .map((d) => [d, firstLine.split(d).length - 1])
      .reduce((top, cur) => (cur[1] > top[1] ? cur : top));
    delimiter = count > 0 ? best : ',';
  }

  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === '') quoted = true;
    else if (ch === delimiter) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }

  const nonEmpty = rows.filter((r) => r.some((c) => c.trim() !== ''));
  const [headers = [], ...body] = nonEmpty;
  return { headers: headers.map((h) => h.trim()), rows: body.map((r) => r.map((c) => c.trim())) };
};

/** { field: columnIndex | null } from the header names. */
export const guessMapping = (headers) => {
  const names = headers.map(normalize);
  const used = new Set();
  const mapping = {};
  IMPORT_FIELDS.forEach((field) => {
    const aliases = ALIASES[field];
    let index = names.findIndex((n, i) => !used.has(i) && aliases.includes(n));
    if (index < 0) index = names.findIndex((n, i) => !used.has(i) && n && aliases.some((a) => a.length > 3 && n.includes(a)));
    mapping[field] = index >= 0 ? index : null;
    if (index >= 0) used.add(index);
  });
  return mapping;
};

const pad = (n) => String(n).padStart(2, '0');

const validDate = (y, m, d) => {
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
};

const fullYear = (y) => (y < 100 ? 2000 + y : y);

/** "YYYY-MM-DD" or null. format: 'ymd' | 'dmy' | 'mdy' (ISO dates always work). */
export const parseDate = (value, format = 'dmy') => {
  const text = String(value ?? '').trim();
  let m = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s].*)?$/);
  let y; let mo; let d;
  if (m) {
    [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  } else {
    m = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})(?:\s.*)?$/);
    if (!m) return null;
    const [a, b] = [Number(m[1]), Number(m[2])];
    y = fullYear(Number(m[3]));
    [d, mo] = format === 'mdy' ? [b, a] : [a, b];
  }
  return validDate(y, mo, d) ? `${y}-${pad(mo)}-${pad(d)}` : null;
};

/** The format that fits a column of dates: ISO, else day-first unless a value proves month-first. */
export const guessDateFormat = (values, fallback = 'dmy') => {
  const texts = values.map((v) => String(v ?? '').trim()).filter(Boolean);
  if (texts.length && texts.every((v) => /^\d{4}[-/.]/.test(v))) return 'ymd';
  let dayFirst = false;
  let monthFirst = false;
  texts.forEach((v) => {
    const m = v.match(/^(\d{1,2})[-/.](\d{1,2})[-/.]/);
    if (!m) return;
    if (Number(m[1]) > 12) dayFirst = true;
    if (Number(m[2]) > 12) monthFirst = true;
  });
  if (dayFirst && !monthFirst) return 'dmy';
  if (monthFirst && !dayFirst) return 'mdy';
  return fallback === 'ymd' ? 'dmy' : fallback;
};

/** "HH:MM" or null. Takes 9, 9:30, 09:30:00, 9h30, 9.30, 9:30 pm, 9pm, Excel fractions (0.375) and date-times. */
export const parseTime = (value) => {
  let text = String(value ?? '').trim().toLowerCase();
  if (!text) return null;
  const dateTime = text.match(/^\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}[t\s]+(.+)$/);
  if (dateTime) text = dateTime[1];

  if (/^0?\.\d+$|^0,\d+$/.test(text)) {
    const minutes = Math.round(parseFloat(text.replace(',', '.')) * 24 * 60);
    return minutes < 24 * 60 ? `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}` : null;
  }

  const m = text.match(/^(\d{1,2})(?:\s*[:h.]\s*(\d{2}))?(?::\d{2})?\s*(a\.?m\.?|p\.?m\.?)?$/);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] || 0);
  const meridiem = m[3]?.[0];
  if (meridiem) {
    if (h < 1 || h > 12) return null;
    if (meridiem === 'p' && h !== 12) h += 12;
    if (meridiem === 'a' && h === 12) h = 0;
  }
  if (h === 24 && min === 0) h = 0;
  return h < 24 && min < 60 ? `${pad(h)}:${pad(min)}` : null;
};

/** Unpaid break in minutes, or null when the cell is empty or unreadable.
 *  30 → 30 min, 0:45 → 45 min, 0.5 / 1,5 (decimal) → hours. */
export const parseBreak = (value) => {
  const text = String(value ?? '').trim().toLowerCase().replace(/\s*(min|mins|minutes|minutos|m)$/, '');
  if (!text) return null;
  const hm = text.match(/^(\d{1,2}):(\d{2})$/);
  if (hm) return Number(hm[1]) * 60 + Number(hm[2]);
  if (/^\d+$/.test(text)) return Number(text);
  if (/^\d*[.,]\d+$/.test(text)) return Math.round(parseFloat(text.replace(',', '.')) * 60);
  return null;
};

/** Job names in the file that don't match an existing job: [{ name, count }]. */
export const unknownJobNames = (rows, jobColumn, works) => {
  if (jobColumn == null) return [];
  const known = new Set(works.map((w) => normalize(w.name)));
  const counts = new Map();
  rows.forEach((r) => {
    const name = (r[jobColumn] || '').trim();
    if (name && !known.has(normalize(name))) counts.set(name, (counts.get(name) || 0) + 1);
  });
  return [...counts].map(([name, count]) => ({ name, count }));
};

/**
 * Rows → shifts for addBulkShifts.
 * @param {object} p
 * @param {string[][]} p.rows
 * @param {object} p.mapping       { field: columnIndex | null }
 * @param {string} p.dateFormat    'ymd' | 'dmy' | 'mdy'
 * @param {object[]} p.works       existing jobs ({ id, name })
 * @param {string} [p.defaultWorkId]  job for rows without a job column/value
 * @param {object} [p.jobChoices]  { fileJobName: workId | '' } for unknown names ('' = skip)
 * @param {object[]} [p.existingShifts]  to skip duplicates (same job, date and start)
 * @returns {{ shifts: object[], skipped: { row: number, reason: string }[], duplicates: number }}
 */
export const buildShifts = ({ rows, mapping, dateFormat, works, defaultWorkId = '', jobChoices = {}, existingShifts = [] }) => {
  const byName = new Map(works.map((w) => [normalize(w.name), w.id]));
  const choices = new Map(Object.entries(jobChoices).map(([name, id]) => [normalize(name), id]));
  const seen = new Set(existingShifts.map((s) => `${s.workId}|${s.startDate || s.date}|${s.startTime}`));
  const cell = (r, field) => (mapping[field] == null ? '' : r[mapping[field]] ?? '');

  const shifts = [];
  const skipped = [];
  let duplicates = 0;

  rows.slice(0, MAX_IMPORT_ROWS).forEach((r, i) => {
    const row = i + 2; // spreadsheet row number (header is row 1)
    const date = parseDate(cell(r, 'date'), dateFormat);
    if (!date) { skipped.push({ row, reason: 'date' }); return; }
    const startTime = parseTime(cell(r, 'startTime'));
    const endTime = parseTime(cell(r, 'endTime'));
    if (!startTime || !endTime || startTime === endTime) { skipped.push({ row, reason: 'time' }); return; }

    const jobName = cell(r, 'job').trim();
    const key = normalize(jobName);
    const workId = jobName
      ? byName.get(key) ?? choices.get(key) ?? ''
      : defaultWorkId;
    if (!workId) { skipped.push({ row, reason: 'job' }); return; }

    const id = `${workId}|${date}|${startTime}`;
    if (seen.has(id)) { duplicates += 1; return; }
    seen.add(id);

    const shift = { workId, startDate: date, startTime, endTime, createdWith: 'import' };
    const breakMinutes = parseBreak(cell(r, 'breakMinutes'));
    if (breakMinutes != null) {
      shift.hadBreak = breakMinutes > 0;
      shift.breakMinutes = breakMinutes;
    }
    const notes = cell(r, 'notes').trim();
    if (notes) shift.notes = notes.slice(0, 500);
    shifts.push(shift);
  });

  return { shifts, skipped, duplicates };
};
