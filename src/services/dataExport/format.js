// src/services/dataExport/format.js
// Pure helpers for "Download my data": turn Firestore documents into plain
// JSON and the shifts into a CSV any spreadsheet opens. No Firebase imports,
// so they are unit-tested on their own.

// Firestore Timestamps and Dates become ISO strings; everything else is copied.
export const toPlain = (value) => {
  if (value == null) return value;
  if (value instanceof Date) return value.toISOString();
  if (typeof value.toDate === 'function') return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(toPlain);
  if (typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, toPlain(v)]));
  }
  return value;
};

// One CSV cell (RFC 4180): quote when needed, objects as JSON. A leading
// = + - @ is prefixed with ' so spreadsheets don't run it as a formula.
export const csvCell = (value) => {
  if (value == null) return '';
  let text = typeof value === 'object' ? JSON.stringify(value) : String(value);
  if (/^[=+\-@\t\r]/.test(text) && !/^-?\d+(\.\d+)?$/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

// Columns shown first, in this order; any other field follows alphabetically.
const SHIFT_COLUMNS = ['date', 'startDate', 'endDate', 'startTime', 'endTime', 'workName', 'type'];
const SKIP = new Set(['id', 'userId']);

/**
 * Shifts as CSV, oldest first, with the job's name next to each shift.
 * @param {object[]} shifts  plain shift objects (see toPlain), with `workId`
 * @param {object[]} works   plain work objects, with `id` and `name`
 */
export const shiftsToCsv = (shifts, works) => {
  const workName = new Map(works.map((w) => [w.id, w.name || '']));
  const rows = shifts
    .map((s) => ({ ...s, workName: workName.get(s.workId) ?? '' }))
    .sort((a, b) => String(a.startDate || a.date || '').localeCompare(String(b.startDate || b.date || ''))
      || String(a.startTime || '').localeCompare(String(b.startTime || '')));

  const extra = new Set();
  rows.forEach((r) => Object.keys(r).forEach((k) => {
    if (!SHIFT_COLUMNS.includes(k) && !SKIP.has(k)) extra.add(k);
  }));
  const columns = [...SHIFT_COLUMNS, ...[...extra].sort()];

  const lines = [columns.join(','), ...rows.map((r) => columns.map((c) => csvCell(r[c])).join(','))];
  // BOM so Excel reads accents correctly
  return `﻿${lines.join('\r\n')}\r\n`;
};
