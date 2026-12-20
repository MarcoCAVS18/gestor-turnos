// src/services/report/reportPdf.js
// Premium report as an A4 PDF, in the user's language: the summary and its
// comparison first, then every breakdown, the payslip check and the full
// list of shifts, and how it's calculated. Drawn with the shared PDF kit.

import { createPdf } from '../pdf/pdfKit';
import { createReportFormat } from './format';

/**
 * @param {object} report - buildReport()
 * @param {object} o
 * @param {Function} o.t - i18next t
 * @param {string} o.locale - e.g. 'es-AR'
 * @param {string} [o.holderName]
 * @param {string} [o.currency] - ISO code
 * @returns {Blob}
 */
export const createReportPdf = (report, { t, locale, holderName = '', currency = '' }) => {
  const f = createReportFormat(locale);
  const k = (key, opts) => t(`report.pdf.${key}`, opts);
  const col = (key) => k(`cols.${key}`);
  const pdf = createPdf({
    footer: (page, pages) => [k('footer', { name: holderName || k('title') }), k('page', { page, pages })],
  });
  const { summary: s, comparison: c } = report;
  const preset = report.period.preset && report.period.preset !== 'custom' ? t(`report.periods.${report.period.preset}`) : null;

  pdf.title(k('title'), [f.range(report.period.from, report.period.to), preset].filter(Boolean).join(' · '));
  pdf.details([
    [k('holder'), holderName || '—'],
    [k('period'), f.range(report.period.from, report.period.to)],
    [k('jobs'), report.jobs ? report.jobs.join(', ') : k('allJobs')],
    ...(currency ? [[k('currency'), currency]] : []),
    [k('generated'), k('generatedWith', { date: f.date(report.generatedAt) })],
  ]);

  if (report.empty) {
    pdf.paragraph(k('noShifts'));
    if (report.scheduled) pdf.note(k('scheduled', { count: report.scheduled }));
    return pdf.toBlob();
  }

  pdf.tiles([
    { label: k('tiles.gross'), value: f.money(s.gross), note: c.grossChange === null ? k('tiles.noPrevious') : `${f.pct(c.grossChange)} ${k('tiles.vsPrevious')}` },
    { label: k('tiles.net'), value: f.money(s.net), note: k('tiles.netNote') },
    { label: k('tiles.hours'), value: f.num(s.hours, 2) },
    { label: k('tiles.shifts'), value: String(s.shifts) },
    { label: k('tiles.perHour'), value: f.money(s.perHour) },
    { label: k('tiles.days'), value: String(s.days) },
    { label: k('tiles.avgShift'), value: f.hours(s.avgShiftHours) },
    { label: col('tips'), value: f.money(s.tips) },
  ]);
  if (report.scheduled) pdf.note(k('scheduled', { count: report.scheduled }));

  // ── Comparison (only when there is something to compare with) ────────────
  if (c.shifts > 0) {
    pdf.heading(k('sections.comparison'));
    pdf.table(
      [{ label: '', width: 40 }, { label: col('thisPeriod'), width: 30, align: 'right' }, { label: `${col('previous')} (${f.short(c.from)} – ${f.short(c.to)})`, width: 50, align: 'right' }, { label: col('change'), width: 20, align: 'right' }],
      [
        [col('gross'), f.money(s.gross), f.money(c.gross), f.pct(c.grossChange)],
        [col('hours'), f.num(s.hours, 2), f.num(c.hours, 2), f.pct(c.hoursChange)],
        [col('shifts'), String(s.shifts), String(c.shifts), f.pct(c.shiftsChange)],
      ]
    );
  }

  // ── By job ───────────────────────────────────────────────────────────────
  pdf.heading(k('sections.byJob'));
  pdf.table(
    [
      { label: col('job'), width: 40 }, { label: col('shifts'), width: 14, align: 'right' }, { label: col('hours'), width: 16, align: 'right' },
      { label: col('gross'), width: 24, align: 'right' }, { label: col('net'), width: 24, align: 'right' },
      { label: col('perHour'), width: 18, align: 'right' }, { label: col('share'), width: 14, align: 'right' },
    ],
    report.byWork.map((w) => [w.name, String(w.shifts), f.num(w.hours, 2), f.money(w.gross), f.money(w.net), f.money(w.perHour), `${f.num(w.share)}%`]),
    { totals: [col('total'), String(s.shifts), f.num(s.hours, 2), f.money(s.gross), f.money(s.net), f.money(s.perHour), '100%'] }
  );

  // ── Rates ────────────────────────────────────────────────────────────────
  if (report.byRate.length) {
    pdf.heading(k('sections.byRate'));
    pdf.table(
      [{ label: col('rate'), width: 40 }, { label: col('hours'), width: 20, align: 'right' }, { label: col('earnings'), width: 25, align: 'right' }, { label: col('avgRate'), width: 25, align: 'right' }],
      report.byRate.map((r) => [t(`report.rates.${r.type}`), f.num(r.hours, 2), f.money(r.earnings), f.money(r.avgRate)])
    );
  }

  // ── Time ─────────────────────────────────────────────────────────────────
  const timeCols = (first) => [
    { label: first, width: 44 }, { label: col('shifts'), width: 14, align: 'right' }, { label: col('days'), width: 12, align: 'right' },
    { label: col('hours'), width: 16, align: 'right' }, { label: col('gross'), width: 24, align: 'right' }, { label: col('net'), width: 24, align: 'right' },
  ];
  const timeRow = (label, x) => [label, String(x.shifts), String(x.days), f.num(x.hours, 2), f.money(x.gross), f.money(x.net)];
  if (report.byMonth.length > 1) {
    pdf.heading(k('sections.byMonth'));
    pdf.table(timeCols(col('month')), report.byMonth.map((m) => timeRow(f.month(m.month), m)));
  }
  if (report.byWeek.length > 1 && report.byWeek.length <= 60) {
    pdf.heading(k('sections.byWeek'));
    pdf.table(timeCols(col('week')), report.byWeek.map((w) => timeRow(`${f.short(w.weekStart)} – ${f.short(w.weekEnd)}`, w)));
  }
  pdf.heading(k('sections.byWeekday'));
  pdf.bars(report.byWeekday.map((d) => ({ label: `${t(`report.weekdays.${d.day}`)} · ${d.shifts}`, value: d.gross, display: f.money(d.gross) })));

  // ── Delivery ─────────────────────────────────────────────────────────────
  if (report.delivery) {
    const d = report.delivery;
    pdf.heading(k('sections.delivery'));
    pdf.tiles([
      { label: k('deliveryTiles.orders'), value: f.num(d.orders, 0) },
      { label: k('deliveryTiles.perOrder'), value: f.money(d.perOrder) },
      { label: k('deliveryTiles.perHourNet'), value: f.money(d.perHour) },
      { label: k('deliveryTiles.km'), value: f.num(d.km) },
    ]);
    pdf.table(
      [
        { label: col('platform'), width: 34 }, { label: col('shifts'), width: 14, align: 'right' }, { label: col('orders'), width: 16, align: 'right' },
        { label: col('hours'), width: 15, align: 'right' }, { label: col('gross'), width: 22, align: 'right' }, { label: col('tips'), width: 20, align: 'right' }, { label: col('net'), width: 22, align: 'right' },
      ],
      d.byPlatform.map((p) => [p.platform, String(p.shifts), String(p.orders), f.num(p.hours, 2), f.money(p.gross), f.money(p.tips), f.money(p.net)])
    );
  }

  // ── Payslips ─────────────────────────────────────────────────────────────
  if (report.payslips.length) {
    pdf.heading(k('sections.payslips'));
    pdf.table(
      [
        { label: col('payPeriod'), width: 34 }, { label: col('job'), width: 26 }, { label: col('payslipHours'), width: 18, align: 'right' },
        { label: col('oraryHours'), width: 16, align: 'right' }, { label: col('payslipGross'), width: 22, align: 'right' },
        { label: col('oraryGross'), width: 22, align: 'right' }, { label: col('difference'), width: 20, align: 'right' },
      ],
      report.payslips.map((p) => [
        `${f.short(p.periodStart)} – ${f.short(p.periodEnd)}`, p.workName, f.num(p.payslipHours, 2), f.num(p.oraryHours, 2),
        f.money(p.payslipGross), f.money(p.oraryGross), `${p.grossDiff > 0 ? '+' : ''}${f.money(p.grossDiff)}`,
      ])
    );
    pdf.note(k('payslipsNote'));
  }
  if (report.unmatchedPayslips > 0) pdf.note(k('payslipsUnmatched', { count: report.unmatchedPayslips }));

  // ── Every shift ──────────────────────────────────────────────────────────
  pdf.heading(k('sections.shifts'), { pageBreak: true });
  pdf.table(
    [
      { label: col('date'), width: 19 }, { label: col('day'), width: 9 }, { label: col('job'), width: 28 },
      { label: col('start'), width: 11 }, { label: col('end'), width: 11 }, { label: col('break'), width: 12, align: 'right' },
      { label: col('hours'), width: 12, align: 'right' }, { label: col('gross'), width: 20, align: 'right' }, { label: col('net'), width: 20, align: 'right' },
      { label: col('notes'), width: 28 },
    ],
    report.shifts.map((r) => [
      f.short(r.date), t(`report.weekdays.${r.weekday}`), r.workName, r.start, r.end,
      r.breakMinutes ? `${r.breakMinutes} min` : '—', f.num(r.hours, 2), f.money(r.gross), f.money(r.net), r.notes,
    ]),
    { totals: [col('total'), '', '', '', '', '', f.num(s.hours, 2), f.money(s.gross), f.money(s.net), ''], size: 7.5 }
  );

  pdf.heading(k('sections.method'));
  pdf.note(k('method1'));
  pdf.note(k('method2'));

  return pdf.toBlob();
};
