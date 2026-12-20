// src/services/visaDossier/dossierPdf.js
// F-2: draws the visa record (buildVisaDossier) as an A4 PDF. Always in
// English: it's meant to go with a Home Affairs application, whatever the
// app language is. Same palette and margins as the Premium report.

import jsPDF from 'jspdf';
import { COLORS, LAYOUT, setupDocument } from '../export/pdf/PDFStyles';
import { formatAbn } from '../../utils/abn';

const { left: X, top: TOP, bottom: BOTTOM } = LAYOUT.margin;
const W = LAYOUT.contentWidth;
const RIGHT = X + W;
const MAX_Y = LAYOUT.pageHeight - BOTTOM - 4;
const ROW = 6.2;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// "6 Jul 2026" in the text, "06/07/2026" (Australian order) in the tables
const date = (iso) => (iso ? `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}` : '—');
const short = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '—');
const num = (n, digits = 1) => new Intl.NumberFormat('en-AU', { maximumFractionDigits: digits }).format(n || 0);
const money = (n) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n || 0);
// Home Affairs' own names for the specified work industries
const INDUSTRY = {
  plantAnimal: 'Plant and animal cultivation', construction: 'Construction', tourism: 'Tourism and hospitality',
  fishing: 'Fishing and pearling', treeFarming: 'Tree farming and felling', mining: 'Mining',
  bushfireRecovery: 'Bushfire recovery', disasterRecovery: 'Natural disaster recovery', covidHealth: 'Critical COVID-19 work',
};
const industry = (key) => INDUSTRY[key] || '—';
const CHECK = { yes: 'Counts', no: 'Does not count', unknown: 'Not checked' };

/** Cuts text to fit a width, with an ellipsis. */
const fit = (doc, text, width) => {
  const value = String(text ?? '');
  if (doc.getTextWidth(value) <= width) return value;
  let cut = value;
  while (cut.length > 1 && doc.getTextWidth(`${cut}…`) > width) cut = cut.slice(0, -1);
  return `${cut}…`;
};

export const renderVisaDossierPdf = (dossier, { holderName = '' } = {}) => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  setupDocument(doc);
  let y = TOP;

  const newPage = () => { doc.addPage(); y = TOP; };
  const ensure = (space) => { if (y + space > MAX_Y) newPage(); };

  const heading = (text) => {
    ensure(18);
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(COLORS.primary);
    doc.text(text, X, y);
    y += 2.5;
    doc.setDrawColor(COLORS.primaryLight);
    doc.setLineWidth(0.4);
    doc.line(X, y, RIGHT, y);
    y += 5;
  };

  const paragraph = (text, { size = 9, color = COLORS.darkGray, bold = false } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(color);
    doc.splitTextToSize(text, W).forEach((line) => {
      ensure(5);
      doc.text(line, X, y);
      y += size * 0.45;
    });
    y += 1.5;
  };

  // columns: [{ label, width, align? }]; rows: arrays of strings
  const table = (columns, rows) => {
    const drawHeader = () => {
      doc.setFillColor(COLORS.primary);
      doc.rect(X, y, W, 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(COLORS.white);
      let cx = X;
      columns.forEach((c) => {
        const tx = c.align === 'right' ? cx + c.width - 1.5 : cx + 1.5;
        doc.text(fit(doc, c.label, c.width - 3), tx, y + 4.6, { align: c.align === 'right' ? 'right' : 'left' });
        cx += c.width;
      });
      y += 7;
    };
    ensure(7 + ROW * 2);
    drawHeader();
    doc.setFontSize(8);
    rows.forEach((row, i) => {
      if (y + ROW > MAX_Y) { newPage(); drawHeader(); }
      if (i % 2 === 1) { doc.setFillColor(246, 249, 252); doc.rect(X, y, W, ROW, 'F'); }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(COLORS.darkGray);
      let cx = X;
      row.forEach((cell, ci) => {
        const c = columns[ci];
        const tx = c.align === 'right' ? cx + c.width - 1.5 : cx + 1.5;
        doc.text(fit(doc, cell, c.width - 3), tx, y + 4.2, { align: c.align === 'right' ? 'right' : 'left' });
        cx += c.width;
      });
      doc.setDrawColor('#E5E7EB');
      doc.setLineWidth(0.2);
      doc.line(X, y + ROW, RIGHT, y + ROW);
      y += ROW;
    });
    y += 3;
  };

  const visaLabel = dossier.year === 2 ? 'Third Working Holiday visa' : 'Second Working Holiday visa';
  const subclassLabel = dossier.subclass ? `Subclass ${dossier.subclass}` : 'Subclass 417 / 462';

  // ── Title ────────────────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(COLORS.primary);
  doc.text('Specified work record', X, y + 4);
  y += 11;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(COLORS.gray);
  doc.text(`${visaLabel} · ${subclassLabel}`, X, y);
  y += 8;

  // ── Details ──────────────────────────────────────────────────────────────
  const details = [
    ['Visa holder', holderName || '—'],
    ['Record for', `${visaLabel} (${dossier.year === 2 ? 'work done on the second visa' : 'work done on the first visa'})`],
    ['Period covered', `${date(dossier.firstDate)} to ${date(dossier.lastDate)}`],
    ['Days counted', `${num(dossier.totalDays)} of ${dossier.goal} days`],
    ['Generated', `${date(dossier.generatedAt)} with Orary (orary.app)`],
  ];
  doc.setFontSize(9);
  details.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(COLORS.gray);
    doc.text(label, X, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(COLORS.darkGray);
    doc.text(fit(doc, value, W - 38), X + 38, y);
    y += 5.5;
  });
  y += 2;

  // ── Summary tiles ────────────────────────────────────────────────────────
  const totalHours = dossier.employers.reduce((s, e) => s + e.hours, 0);
  const tiles = [
    ['Days counted', `${num(dossier.totalDays)} / ${dossier.goal}`],
    ['Weeks with work', String(dossier.weeks.length)],
    ['Employers', String(dossier.employers.length)],
    ['Paid hours', num(totalHours)],
  ];
  const tileW = (W - 3 * 4) / 4;
  tiles.forEach(([label, value], i) => {
    const tx = X + i * (tileW + 4);
    doc.setFillColor(COLORS.veryLightGray);
    doc.roundedRect(tx, y, tileW, 17, 2, 2, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(COLORS.gray);
    doc.text(label.toUpperCase(), tx + 3, y + 5.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(COLORS.primary);
    doc.text(value, tx + 3, y + 13);
  });
  y += 22;

  // ── Employers ────────────────────────────────────────────────────────────
  heading('Employers');
  table(
    [
      { label: 'Employer', width: 34 }, { label: 'ABN', width: 24 }, { label: 'Postcode', width: 15 },
      { label: 'Industry', width: 40 }, { label: 'First – last shift', width: 35 }, { label: 'Days', width: 10, align: 'right' },
      { label: 'Hours', width: 16, align: 'right' },
    ],
    dossier.employers.map((e) => [
      e.businessName || e.name, e.abn ? formatAbn(e.abn) : '—', e.postcode || '—', industry(e.industry),
      `${short(e.firstDate)} – ${short(e.lastDate)}`, String(e.daysWorked), num(e.hours, 2),
    ])
  );
  const checks = dossier.employers.map((e) => `${e.businessName || e.name}: ${e.check.map((c) => `${CHECK[c.result]} for ${c.subclass}`).join(', ')}`);
  paragraph(`Specified work check (postcode and industry against the Home Affairs lists): ${checks.join('; ')}.`, { size: 8, color: COLORS.gray });

  // ── Weeks ────────────────────────────────────────────────────────────────
  heading('Week by week');
  table(
    [
      { label: 'Week (Mon–Sun)', width: 36 }, { label: 'Employer(s)', width: 58 }, { label: 'Days worked', width: 20, align: 'right' },
      { label: 'Paid hours', width: 20, align: 'right' }, { label: 'Visa days', width: 18, align: 'right' },
      { label: 'Running total', width: 22, align: 'right' },
    ],
    dossier.weeks.map((w) => [
      `${short(w.weekStart)} – ${short(w.weekEnd)}`, w.employers.join(', '), String(w.daysWorked),
      num(w.hours, 2), num(w.visaDays), num(w.runningTotal),
    ])
  );
  if (dossier.manualDays > 0) {
    paragraph(`Plus ${num(dossier.manualDays)} days declared by the visa holder for work before they used Orary. Those days are not backed by the shift records above.`, { size: 8, color: COLORS.gray });
  }

  // ── Payslips ─────────────────────────────────────────────────────────────
  heading('Payslips for this period');
  if (dossier.payslips.length) {
    table(
      [
        { label: 'Employer on payslip', width: 64 }, { label: 'Pay period', width: 54 },
        { label: 'Hours', width: 26, align: 'right' }, { label: 'Gross', width: 30, align: 'right' },
      ],
      dossier.payslips.map((p) => [p.employer || '—', `${short(p.periodStart)} – ${short(p.periodEnd)}`, num(p.hours, 2), money(p.gross)])
    );
  } else {
    paragraph('No payslips were uploaded to Orary for this period. Attach them to the application separately.', { size: 8.5, color: COLORS.gray });
  }

  // ── How the days are counted ─────────────────────────────────────────────
  heading('How the days are counted');
  paragraph('Following the Home Affairs guidance on specified work, each Monday–Sunday week is counted on its own. Each day worked counts as one normal work day at most, in proportion to the normal day set for the job (7.6 hours unless set otherwise). Normal days convert to calendar days at the rate of a full-time week for the role (5 days by default, so 7 ÷ 5 = 1.4 each, weekend included). A full-time week counts 7 days and no week counts more than 7. Only shifts already worked are counted, using paid hours (unpaid breaks deducted).');
  paragraph('This record was prepared by the visa holder with Orary (orary.app) from their own shift records. It is not an official document and does not replace payslips, bank statements or the Form 1263 signed by each employer. Requirements can change: check immi.homeaffairs.gov.au.', { size: 8, color: COLORS.gray });

  // ── Footer on every page ─────────────────────────────────────────────────
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p += 1) {
    doc.setPage(p);
    const fy = LAYOUT.pageHeight - BOTTOM + 6;
    doc.setDrawColor('#E5E7EB');
    doc.setLineWidth(0.3);
    doc.line(X, fy - 3, RIGHT, fy - 3);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(COLORS.lightGray);
    doc.text(`Specified work record${holderName ? ` · ${holderName}` : ''}`, X, fy);
    doc.text(`Page ${p} of ${pages}`, RIGHT, fy, { align: 'right' });
  }

  return doc.output('blob');
};
