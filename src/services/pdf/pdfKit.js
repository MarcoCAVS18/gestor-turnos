// src/services/pdf/pdfKit.js
// The building blocks shared by Orary's PDFs (Premium report, visa record):
// A4, helvetica, Orary pink as the only accent on greys. Each PDF composes
// these instead of drawing its own tables and headings.

import jsPDF from 'jspdf';

export const PDF_COLORS = {
  accent: '#DB2777',
  accentSoft: '#FCE7F3',
  ink: '#111827',
  text: '#374151',
  muted: '#6B7280',
  faint: '#9CA3AF',
  line: '#E5E7EB',
  fill: '#F9FAFB',
  header: '#F3F4F6',
  white: '#FFFFFF',
};

const PAGE_W = 210;
const PAGE_H = 297;
export const PDF_MARGIN = 16;
export const PDF_WIDTH = PAGE_W - PDF_MARGIN * 2;
const RIGHT = PAGE_W - PDF_MARGIN;
const TOP = 18;
const MAX_Y = PAGE_H - 20;
const ROW = 6;

/** Cuts text to fit a width, with an ellipsis. */
const fit = (doc, text, width) => {
  const value = String(text ?? '');
  if (doc.getTextWidth(value) <= width) return value;
  let cut = value;
  while (cut.length > 1 && doc.getTextWidth(`${cut}…`) > width) cut = cut.slice(0, -1);
  return `${cut}…`;
};

/**
 * @param {object} [options]
 * @param {(page: number, pages: number) => string} [options.footer] - footer text
 * @param {'portrait'|'landscape'} [options.orientation]
 */
export const createPdf = ({ footer } = {}) => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.setFont('helvetica', 'normal');
  doc.setLineHeightFactor(1.3);
  let y = TOP;

  const kit = {
    doc,
    get y() { return y; },
    set y(value) { y = value; },
    width: PDF_WIDTH,
    left: PDF_MARGIN,

    newPage() { doc.addPage(); y = TOP; },
    ensure(space) { if (y + space > MAX_Y) kit.newPage(); },
    gap(mm = 4) { y += mm; },

    /** Big title with an optional grey line under it. */
    title(text, subtitle) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.setTextColor(PDF_COLORS.ink);
      doc.text(text, PDF_MARGIN, y + 5);
      y += 11;
      if (subtitle) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(PDF_COLORS.muted);
        doc.text(subtitle, PDF_MARGIN, y);
        y += 5;
      }
      doc.setDrawColor(PDF_COLORS.accent);
      doc.setLineWidth(0.8);
      doc.line(PDF_MARGIN, y, PDF_MARGIN + 18, y);
      y += 8;
    },

    /** Label / value lines, e.g. holder, period, generated. */
    details(rows, labelWidth = 38) {
      doc.setFontSize(9);
      rows.forEach(([label, value]) => {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(PDF_COLORS.muted);
        doc.text(label, PDF_MARGIN, y);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(PDF_COLORS.ink);
        doc.text(fit(doc, value, PDF_WIDTH - labelWidth), PDF_MARGIN + labelWidth, y);
        y += 5.5;
      });
      y += 2;
    },

    /** A row of figures: [{ label, value, note? }]. Up to 4 per row. */
    tiles(items, perRow = 4) {
      const gapX = 4;
      const tileW = (PDF_WIDTH - gapX * (perRow - 1)) / perRow;
      const drawTile = ({ label, value, note }, j) => {
        const tx = PDF_MARGIN + j * (tileW + gapX);
        doc.setFillColor(PDF_COLORS.fill);
        doc.setDrawColor(PDF_COLORS.line);
        doc.setLineWidth(0.2);
        doc.roundedRect(tx, y, tileW, 19, 1.5, 1.5, 'FD');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(PDF_COLORS.muted);
        doc.text(fit(doc, label.toUpperCase(), tileW - 6), tx + 3, y + 5.5);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(PDF_COLORS.ink);
        doc.text(fit(doc, value, tileW - 6), tx + 3, y + 12.5);
        if (note) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7);
          doc.setTextColor(PDF_COLORS.muted);
          doc.text(fit(doc, note, tileW - 6), tx + 3, y + 16.5);
        }
      };
      const rows = [];
      for (let i = 0; i < items.length; i += perRow) rows.push(items.slice(i, i + perRow));
      rows.forEach((row) => {
        kit.ensure(22);
        row.forEach(drawTile);
        y += 23;
      });
    },

    heading(text, { pageBreak = false } = {}) {
      if (pageBreak) kit.newPage();
      kit.ensure(20);
      y += 3;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(PDF_COLORS.ink);
      doc.text(text, PDF_MARGIN, y);
      y += 2.5;
      doc.setDrawColor(PDF_COLORS.line);
      doc.setLineWidth(0.3);
      doc.line(PDF_MARGIN, y, RIGHT, y);
      y += 5;
    },

    paragraph(text, { size = 9, color = PDF_COLORS.text, bold = false } = {}) {
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setFontSize(size);
      doc.setTextColor(color);
      doc.splitTextToSize(text, PDF_WIDTH).forEach((line) => {
        kit.ensure(5);
        doc.text(line, PDF_MARGIN, y);
        y += size * 0.45;
      });
      y += 1.5;
    },

    note(text) { kit.paragraph(text, { size: 8, color: PDF_COLORS.muted }); },

    /**
     * columns: [{ label, width (share of the width, any unit), align? }]
     * rows: arrays of strings. totals: optional last row in bold.
     */
    table(columns, rows, { totals = null, size = 8 } = {}) {
      const sum = columns.reduce((s, c) => s + c.width, 0);
      const cols = columns.map((c) => ({ ...c, w: (c.width / sum) * PDF_WIDTH }));
      const cells = (row, { bold = false, color = PDF_COLORS.text } = {}) => {
        doc.setFont('helvetica', bold ? 'bold' : 'normal');
        doc.setFontSize(size);
        doc.setTextColor(color);
        let cx = PDF_MARGIN;
        row.forEach((cell, i) => {
          const c = cols[i];
          const right = c.align === 'right';
          doc.text(fit(doc, cell, c.w - 3), right ? cx + c.w - 1.5 : cx + 1.5, y + 4.1, { align: right ? 'right' : 'left' });
          cx += c.w;
        });
      };
      const header = () => {
        doc.setFillColor(PDF_COLORS.header);
        doc.rect(PDF_MARGIN, y, PDF_WIDTH, 6.5, 'F');
        doc.setDrawColor(PDF_COLORS.accent);
        doc.setLineWidth(0.4);
        doc.line(PDF_MARGIN, y + 6.5, RIGHT, y + 6.5);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(size - 0.5);
        doc.setTextColor(PDF_COLORS.muted);
        let cx = PDF_MARGIN;
        cols.forEach((c) => {
          const right = c.align === 'right';
          doc.text(fit(doc, c.label, c.w - 3), right ? cx + c.w - 1.5 : cx + 1.5, y + 4.3, { align: right ? 'right' : 'left' });
          cx += c.w;
        });
        y += 6.5;
      };
      kit.ensure(6.5 + ROW * 2);
      header();
      rows.forEach((row, i) => {
        if (y + ROW > MAX_Y) { kit.newPage(); header(); }
        if (i % 2 === 1) { doc.setFillColor(PDF_COLORS.fill); doc.rect(PDF_MARGIN, y, PDF_WIDTH, ROW, 'F'); }
        cells(row);
        doc.setDrawColor(PDF_COLORS.line);
        doc.setLineWidth(0.15);
        doc.line(PDF_MARGIN, y + ROW, RIGHT, y + ROW);
        y += ROW;
      });
      if (totals) {
        if (y + ROW > MAX_Y) { kit.newPage(); header(); }
        doc.setFillColor(PDF_COLORS.accentSoft);
        doc.rect(PDF_MARGIN, y, PDF_WIDTH, ROW, 'F');
        cells(totals, { bold: true, color: PDF_COLORS.ink });
        y += ROW;
      }
      y += 4;
    },

    /** Horizontal bars: [{ label, value, display }], scaled to the biggest. */
    bars(items) {
      const max = Math.max(...items.map((i) => i.value), 0) || 1;
      const labelW = 34;
      const valueW = 28;
      const barW = PDF_WIDTH - labelW - valueW - 4;
      items.forEach(({ label, value, display }) => {
        kit.ensure(6);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(PDF_COLORS.text);
        doc.text(fit(doc, label, labelW - 2), PDF_MARGIN, y + 3.6);
        doc.setFillColor(PDF_COLORS.line);
        doc.rect(PDF_MARGIN + labelW, y + 1, barW, 3.4, 'F');
        if (value > 0) {
          doc.setFillColor(PDF_COLORS.accent);
          doc.rect(PDF_MARGIN + labelW, y + 1, Math.max(0.6, (value / max) * barW), 3.4, 'F');
        }
        doc.setFont('helvetica', 'bold');
        doc.text(display, RIGHT, y + 3.6, { align: 'right' });
        y += 6;
      });
      y += 3;
    },

    /** Footer on every page, then the file. */
    toBlob() {
      const pages = doc.getNumberOfPages();
      for (let p = 1; p <= pages; p += 1) {
        doc.setPage(p);
        doc.setDrawColor(PDF_COLORS.line);
        doc.setLineWidth(0.2);
        doc.line(PDF_MARGIN, PAGE_H - 13, RIGHT, PAGE_H - 13);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(PDF_COLORS.faint);
        if (footer) {
          const [left, right] = [].concat(footer(p, pages));
          if (left) doc.text(left, PDF_MARGIN, PAGE_H - 8.5);
          if (right) doc.text(right, RIGHT, PAGE_H - 8.5, { align: 'right' });
        }
      }
      return doc.output('blob');
    },
  };
  return kit;
};
