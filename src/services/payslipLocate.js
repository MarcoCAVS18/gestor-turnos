// src/services/payslipLocate.js
// F-14: where on the PDF each number Orary read sits, so Calculations can
// mark it over the page. Nothing here is saved; it is worked out again from
// the PDF each time it is shown.
//
// A mark: { id, kind, page, box: { x, y, w, h } in PDF units (origin at the
// bottom left, as pdf.js gives it), earningIndex? | field? }
//   kind: worked / penalty / leave / other (earning rows), or total.

import { findEarningRows, getLayoutLines, loadPdf } from './payslipParser';

const YTD_RE = /\b(ytd|year\s*to\s*date|y\.t\.d|acumulado|cumul)\b/i;
const LABELS = {
  gross: /gross|total\s*(earnings|pay|wages)|bruto|brut/i,
  tax: /\btax\b|payg|paye|withholding|impuesto|imp[oô]t/i,
  net: /net\s*pay|\bnet+\b|neto|net\s*[àa]\s*payer/i,
};

const near = (a, b) => Math.abs(a - b) < 0.005;
const cellNumber = (str) => {
  const clean = String(str).replace(/[$€£\s]/g, '').replace(/,(?=\d{3}\b)/g, '');
  return /^-?\d+(\.\d+)?$/.test(clean) ? Number(clean) : null;
};

// Box around a whole row, a little taller than the text so it reads as a band
const rowBox = (line) => {
  const xs = line.items.map((i) => i.x);
  const ends = line.items.map((i) => i.x + (i.w || 0));
  const h = Math.max(...line.items.map((i) => i.h || 8), 8);
  return { x: Math.min(...xs) - 2, y: line.y - h * 0.3, w: Math.max(...ends) - Math.min(...xs) + 4, h: h * 1.5 };
};
const cellBox = (cell, line) => {
  const h = cell.h || 8;
  return { x: cell.x - 2, y: line.y - h * 0.3, w: (cell.w || h * 3) + 4, h: h * 1.5 };
};

// The payslip's own row for a row read again from the PDF, so an edit lands
// on the saved row: same text and amount, else same text (a row the user
// already corrected no longer has the PDF's amount).
const savedIndex = (saved, row, taken) => {
  const free = (i) => !taken.has(i);
  const exact = saved.findIndex((s, i) => free(i) && s.description === row.description && near(Number(s.amount), row.amount));
  return exact >= 0 ? exact : saved.findIndex((s, i) => free(i) && s.description === row.description);
};

/**
 * @param {Array} lines - getLayoutLines(pdf).lines
 * @param {object} payslip - { gross, tax, earnings? }
 * @returns {Array} marks
 */
export function locateMarks(lines, payslip) {
  const marks = [];
  const saved = Array.isArray(payslip?.earnings) ? payslip.earnings : [];
  const taken = new Set();
  const earningLines = new Set();

  findEarningRows(lines).forEach(({ row, line }, i) => {
    if (!line.items?.length) return;
    const index = savedIndex(saved, row, taken);
    if (index >= 0) taken.add(index);
    earningLines.add(line);
    marks.push({ id: `row-${i}`, kind: row.kind, page: line.page, box: rowBox(line), earningIndex: index >= 0 ? index : null, row });
  });

  // Totals: the cell holding the value, on a labelled line if there is one,
  // never in a year-to-date column or on an earnings row
  const gross = Number(payslip?.gross);
  const tax = Number(payslip?.tax);
  const values = { gross, tax, net: gross - tax };
  Object.entries(values).forEach(([field, value]) => {
    if (!(value > 0)) return;
    const hits = [];
    lines.forEach((line) => {
      if (!line.items?.length || earningLines.has(line)) return;
      line.items.forEach((cell, c) => {
        if (cellNumber(cell.str) === null || !near(cellNumber(cell.str), value)) return;
        const before = line.items.slice(0, c).map((x) => x.str).join(' ');
        if (YTD_RE.test(before)) return;
        hits.push({ cell, line, labelled: LABELS[field].test(line.text) });
      });
    });
    const hit = hits.find((h) => h.labelled) || hits[0];
    if (hit) marks.push({ id: `total-${field}`, kind: 'total', page: hit.line.page, box: cellBox(hit.cell, hit.line), field });
  });
  return marks;
}

/**
 * Opens a stored PDF for the view: the pdf.js document (to draw its pages)
 * and its text lines (for locateMarks, worked out again after each edit).
 * Throws when the file isn't a readable PDF.
 */
export async function readPayslipPdf(blob) {
  const pdf = await loadPdf(blob);
  const { lines } = await getLayoutLines(pdf);
  return { pdf, lines };
}
