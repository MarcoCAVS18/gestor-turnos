// src/services/report/reportXlsx.js
// Premium report as an Excel workbook, for people who work with the numbers:
// real numbers, dates and currency formats (not text), a filter on every
// table and totals that follow the filter. Sheets: summary, every shift, by
// job, rate, week, month and weekday, delivery and payslips when there are.

import * as XLSX from 'xlsx-js-style';
import { getExcelCurrencyFormat } from '../../utils/currency';
import { RATE_TYPES } from './buildReport';
import { createReportFormat } from './format';

const INK = '111827';
const MUTED = '6B7280';
const ACCENT = 'DB2777';
const FONT = { name: 'Calibri', sz: 11, color: { rgb: INK } };
const STYLE = {
  title: { font: { ...FONT, sz: 16, bold: true } },
  subtitle: { font: { ...FONT, color: { rgb: MUTED } } },
  label: { font: { ...FONT, color: { rgb: MUTED } } },
  section: { font: { ...FONT, sz: 12, bold: true } },
  header: {
    font: { ...FONT, bold: true, color: { rgb: '374151' } },
    fill: { fgColor: { rgb: 'F3F4F6' } },
    border: { bottom: { style: 'medium', color: { rgb: ACCENT } } },
    alignment: { vertical: 'center', wrapText: true },
  },
  cell: { font: FONT },
  total: { font: { ...FONT, bold: true }, fill: { fgColor: { rgb: 'FCE7F3' } } },
};

const serial = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return (Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000;
};
const colName = (i) => XLSX.utils.encode_col(i);

/**
 * Builds a sheet from a table description.
 * @param {object} o
 * @param {Array<[string, string]>} [o.top] - title/subtitle lines above the table
 * @param {Array<{ label, width?, type?: 'text'|'number'|'money'|'hours'|'date'|'pct'|'int', sum? }>} o.columns
 * @param {any[][]} o.rows
 * @param {boolean} [o.totals] - SUBTOTAL row for columns with sum: true
 * @param {string} o.totalLabel
 */
const tableSheet = ({ top = [], columns, rows, totals = false, totalLabel = 'Total', dateFormat }) => {
  const ws = {};
  const formats = { money: getExcelCurrencyFormat(), hours: '#,##0.00', number: '#,##0.##', int: '#,##0', pct: '0.0%', date: dateFormat };
  let r = 0;
  top.forEach(([text, style]) => {
    ws[XLSX.utils.encode_cell({ r, c: 0 })] = { v: text, t: 's', s: STYLE[style] || STYLE.subtitle };
    r += 1;
  });
  if (top.length) r += 1;
  const headerRow = r;
  columns.forEach((c, i) => { ws[XLSX.utils.encode_cell({ r, c: i })] = { v: c.label, t: 's', s: STYLE.header }; });
  r += 1;
  const first = r;
  rows.forEach((row) => {
    row.forEach((value, i) => {
      const type = columns[i].type || 'text';
      const ref = XLSX.utils.encode_cell({ r, c: i });
      if (value === null || value === undefined || value === '') { ws[ref] = { v: '', t: 's', s: STYLE.cell }; return; }
      if (type === 'text') ws[ref] = { v: String(value), t: 's', s: STYLE.cell };
      else if (type === 'date') ws[ref] = { v: serial(value), t: 'n', z: formats.date, s: STYLE.cell };
      else ws[ref] = { v: Number(value) || 0, t: 'n', z: formats[type], s: STYLE.cell };
    });
    r += 1;
  });
  const last = r - 1;
  if (totals && rows.length) {
    columns.forEach((c, i) => {
      const ref = XLSX.utils.encode_cell({ r, c: i });
      if (i === 0) ws[ref] = { v: totalLabel, t: 's', s: STYLE.total };
      else if (c.sum) {
        // Cached value too: viewers that don't calculate (Quick Look, previews) show it
        const value = Math.round(rows.reduce((sum, row) => sum + (Number(row[i]) || 0), 0) * 100) / 100;
        ws[ref] = { f: `SUBTOTAL(9,${colName(i)}${first + 1}:${colName(i)}${last + 1})`, v: value, t: 'n', z: formats[c.type], s: STYLE.total };
      }
      else ws[ref] = { v: '', t: 's', s: STYLE.total };
    });
    r += 1;
  }
  ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: Math.max(r - 1, headerRow), c: columns.length - 1 } });
  if (rows.length) ws['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { r: headerRow, c: 0 }, e: { r: last, c: columns.length - 1 } }) };
  ws['!cols'] = columns.map((c) => ({ wch: c.width || 12 }));
  ws['!rows'] = Object.assign([], { [headerRow]: { hpt: 30 } });
  return ws;
};

/**
 * @param {object} report - buildReport()
 * @param {object} o - { t, locale, holderName, currency }
 * @returns {Blob}
 */
export const createReportXlsx = (report, { t, locale = 'en-AU', holderName = '', currency = '' }) => {
  const k = (key, opts) => t(`report.pdf.${key}`, opts);
  const col = (key) => k(`cols.${key}`);
  const sheet = (key) => t(`report.xlsx.sheets.${key}`);
  const dateFormat = locale.toLowerCase() === 'en-us' ? 'mm/dd/yyyy' : 'dd/mm/yyyy';
  const day = (d) => t(`report.weekdays.${d}`);
  const { summary: s, comparison: c } = report;
  const f = createReportFormat(locale);
  const compare = c.shifts > 0;
  const wb = XLSX.utils.book_new();
  const add = (name, ws) => XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
  const table = (o) => tableSheet({ dateFormat, totalLabel: col('total'), ...o });

  // Summary: details, figures and the comparison
  const pct = (n) => (n === null ? null : n / 100);
  const summaryRows = [
    [k('tiles.gross'), s.gross, c.gross, pct(c.grossChange)],
    [k('tiles.net'), s.net, null, null],
    [col('deductions'), s.taxWithheld + s.fuel, null, null],
    [col('tips'), s.tips, null, null],
    [k('tiles.hours'), s.hours, c.hours, pct(c.hoursChange)],
    [k('tiles.shifts'), s.shifts, c.shifts, pct(c.shiftsChange)],
    [k('tiles.days'), s.days, null, null],
    [k('tiles.perHour'), s.perHour, null, null],
    [k('tiles.avgShift'), s.avgShiftHours, null, null],
  ].map((row) => (compare ? row : row.slice(0, 2)));
  const summary = table({
    top: [
      [k('title'), 'title'],
      [`${k('holder')}: ${holderName || '—'}`, 'subtitle'],
      [`${k('period')}: ${f.range(report.period.from, report.period.to)}`, 'subtitle'],
      [`${k('jobs')}: ${report.jobs ? report.jobs.join(', ') : k('allJobs')}${currency ? ` · ${k('currency')}: ${currency}` : ''}`, 'subtitle'],
      [`${k('generated')}: ${k('generatedWith', { date: f.date(report.generatedAt) })}`, 'subtitle'],
    ],
    columns: [
      { label: '', width: 26 }, { label: col('thisPeriod'), width: 16, type: 'number' },
      ...(compare ? [{ label: `${col('previous')} (${f.range(c.from, c.to)})`, width: 30, type: 'number' }, { label: col('change'), width: 12, type: 'pct' }] : []),
    ],
    rows: summaryRows,
  });
  // money format for the money lines (rows 1-4 and per hour)
  const moneyFmt = getExcelCurrencyFormat();
  const firstData = 5 + 2; // 5 top lines + gap + header
  [0, 1, 2, 3, 7].forEach((i) => [1, 2].forEach((ci) => {
    const cell = summary[XLSX.utils.encode_cell({ r: firstData + i, c: ci })];
    if (cell && cell.t === 'n') cell.z = moneyFmt;
  }));
  delete summary['!autofilter'];
  add(sheet('summary'), summary);

  // Every shift
  add(sheet('shifts'), table({
    columns: [
      { label: col('date'), width: 12, type: 'date' }, { label: col('day'), width: 6 }, { label: col('job'), width: 22 },
      { label: col('kind'), width: 11 }, { label: col('start'), width: 8 }, { label: col('end'), width: 8 },
      { label: `${col('break')} (min)`, width: 9, type: 'int', sum: true }, { label: col('hours'), width: 9, type: 'hours', sum: true },
      ...RATE_TYPES.map((r) => ({ label: `${col('hours')}: ${t(`report.rates.${r}`)}`, width: 12, type: 'hours', sum: true })),
      { label: col('gross'), width: 12, type: 'money', sum: true }, { label: col('taxRate'), width: 9, type: 'number' },
      { label: col('deductions'), width: 13, type: 'money', sum: true }, { label: col('net'), width: 12, type: 'money', sum: true },
      { label: col('tips'), width: 10, type: 'money', sum: true }, { label: col('orders'), width: 9, type: 'int', sum: true },
      { label: col('km'), width: 8, type: 'number', sum: true }, { label: col('platform'), width: 14 }, { label: col('notes'), width: 30 },
    ],
    rows: report.shifts.map((r) => [
      r.date, day(r.weekday), r.workName, t(`report.kinds.${r.kind}`), r.start, r.end, r.breakMinutes, r.hours,
      ...RATE_TYPES.map((type) => r.rateHours[type] || null),
      r.gross, r.taxRate || null, r.deductions, r.net, r.tips || null, r.orders || null, r.km || null, r.platform || '', r.notes,
    ]),
    totals: true,
  }));

  const timeColumns = (first, firstType = 'text', width = 24) => [
    { label: first, width, type: firstType }, { label: col('shifts'), width: 9, type: 'int', sum: true },
    { label: col('days'), width: 8, type: 'int', sum: true }, { label: col('hours'), width: 10, type: 'hours', sum: true },
    { label: col('gross'), width: 13, type: 'money', sum: true }, { label: col('net'), width: 13, type: 'money', sum: true },
    { label: col('perHour'), width: 11, type: 'money' },
  ];
  const timeRow = (x) => [x.shifts, x.days, x.hours, x.gross, x.net, x.perHour];

  add(sheet('byJob'), table({
    columns: [...timeColumns(col('job')), { label: col('share'), width: 9, type: 'pct' }],
    rows: report.byWork.map((w) => [w.name, ...timeRow(w), w.share / 100]),
    totals: true,
  }));
  if (report.byRate.length) {
    add(sheet('byRate'), table({
      columns: [{ label: col('rate'), width: 22 }, { label: col('hours'), width: 10, type: 'hours', sum: true }, { label: col('earnings'), width: 13, type: 'money', sum: true }, { label: col('avgRate'), width: 13, type: 'money' }],
      rows: report.byRate.map((r) => [t(`report.rates.${r.type}`), r.hours, r.earnings, r.avgRate]),
      totals: true,
    }));
  }
  add(sheet('byWeek'), table({
    columns: [{ label: col('weekStart'), width: 12, type: 'date' }, { label: col('weekEnd'), width: 12, type: 'date' }, ...timeColumns('').slice(1)],
    rows: report.byWeek.map((w) => [w.weekStart, w.weekEnd, ...timeRow(w)]),
    totals: true,
  }));
  add(sheet('byMonth'), table({
    columns: timeColumns(col('month'), 'text', 12),
    rows: report.byMonth.map((m) => [m.month, ...timeRow(m)]),
    totals: true,
  }));
  add(sheet('byWeekday'), table({
    columns: timeColumns(col('day'), 'text', 10),
    rows: report.byWeekday.map((d) => [day(d.day), ...timeRow(d)]),
    totals: true,
  }));
  if (report.delivery) {
    add(sheet('delivery'), table({
      columns: [
        { label: col('platform'), width: 18 }, { label: col('shifts'), width: 9, type: 'int', sum: true }, { label: col('orders'), width: 9, type: 'int', sum: true },
        { label: col('hours'), width: 9, type: 'hours', sum: true }, { label: col('gross'), width: 12, type: 'money', sum: true },
        { label: col('tips'), width: 11, type: 'money', sum: true }, { label: col('net'), width: 12, type: 'money', sum: true },
      ],
      rows: report.delivery.byPlatform.map((p) => [p.platform, p.shifts, p.orders, p.hours, p.gross, p.tips, p.net]),
      totals: true,
    }));
  }
  if (report.payslips.length) {
    add(sheet('payslips'), table({
      columns: [
        { label: col('weekStart'), width: 12, type: 'date' }, { label: col('weekEnd'), width: 12, type: 'date' }, { label: col('job'), width: 20 },
        { label: col('payslipHours'), width: 11, type: 'hours', sum: true }, { label: col('oraryHours'), width: 11, type: 'hours', sum: true },
        { label: col('payslipGross'), width: 13, type: 'money', sum: true }, { label: col('oraryGross'), width: 13, type: 'money', sum: true },
        { label: col('difference'), width: 12, type: 'money', sum: true },
      ],
      rows: report.payslips.map((p) => [p.periodStart, p.periodEnd, p.workName, p.payslipHours, p.oraryHours, p.payslipGross, p.oraryGross, p.grossDiff]),
      totals: true,
    }));
  }

  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array', cellStyles: true });
  return new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
};
