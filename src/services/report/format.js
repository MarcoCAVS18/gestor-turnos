// src/services/report/format.js
// Number, money and date formats for the report files, in the user's language
// and currency. Intl's special spaces (fr) become plain spaces so the PDF
// fonts can draw them.

import { formatCurrencyForPdf } from '../../utils/currency';

const clean = (text) => text.replace(/[  ]/g, ' ');
const at = (iso) => new Date(`${iso}T12:00:00`);

export const createReportFormat = (locale = 'en-AU') => {
  const numbers = new Map();
  const nf = (digits) => {
    if (!numbers.has(digits)) numbers.set(digits, new Intl.NumberFormat(locale, { maximumFractionDigits: digits }));
    return numbers.get(digits);
  };
  const longDate = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  const shortDate = new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
  const monthName = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' });

  return {
    money: (n) => formatCurrencyForPdf(n || 0),
    num: (n, digits = 1) => clean(nf(digits).format(n || 0)),
    hours: (n) => `${clean(nf(2).format(n || 0))} h`,
    pct: (n) => (n === null || n === undefined ? '—' : `${n > 0 ? '+' : ''}${clean(nf(1).format(n))}%`),
    date: (iso) => (iso ? clean(longDate.format(at(iso))) : '—'),
    short: (iso) => (iso ? clean(shortDate.format(at(iso))) : '—'),
    month: (ym) => {
      const text = clean(monthName.format(at(`${ym}-15`)));
      return text.charAt(0).toUpperCase() + text.slice(1);
    },
    range: (from, to) => `${clean(longDate.format(at(from)))} – ${clean(longDate.format(at(to)))}`,
  };
};
