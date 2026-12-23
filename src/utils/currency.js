// src/utils/currency.js

import { DEFAULT_CURRENCY } from '../constants/currencies';

// The active currency and number locale. ConfigContext sets them from the
// user's settings (see setCurrencyFormat), so every formatter below follows
// the user's currency without props being passed through the whole app.
// Amounts are never converted: this only decides how they are labelled.
let active = { code: DEFAULT_CURRENCY, locale: 'en-AU' };
const formatters = new Map();

/** Called by ConfigContext whenever the currency or the language changes. */
export const setCurrencyFormat = ({ code, locale }) => {
  active = { code: code || DEFAULT_CURRENCY, locale: locale || 'en-AU' };
};

/** @returns {{code: string, locale: string}} the active currency and locale */
export const getCurrencyFormat = () => active;

/**
 * Intl options for the active currency. narrowSymbol shows "$" for AUD and
 * "kr" for SEK instead of "A$" / "SEK" in other locales.
 */
export const getCurrencyOptions = (fractionDigits = 0, code = active.code) => ({
  style: 'currency',
  currency: code,
  currencyDisplay: 'narrowSymbol',
  minimumFractionDigits: fractionDigits,
  maximumFractionDigits: fractionDigits,
});

const getFormatter = (options) => {
  const key = `${active.locale}|${JSON.stringify(options)}`;
  if (!formatters.has(key)) {
    try {
      formatters.set(key, new Intl.NumberFormat(active.locale, options));
    } catch {
      // Old engines without narrowSymbol
      formatters.set(key, new Intl.NumberFormat(active.locale, { ...options, currencyDisplay: 'symbol' }));
    }
  }
  return formatters.get(key);
};

/**
 * Symbol alone ("$", "kr", "€"), e.g. for input prefixes.
 * @param {string} [code] - ISO 4217; defaults to the active currency
 */
export const getCurrencySymbol = (code = active.code) => {
  const part = getFormatter(getCurrencyOptions(0, code)).formatToParts(0).find((p) => p.type === 'currency');
  return part?.value || code;
};

/**
 * Formats a number in the user's currency, rounded to whole units by default.
 * @param {number} amount
 * @param {Intl.NumberFormatOptions} [options] - overrides (e.g. fraction digits)
 * @returns {string}
 */
export const formatCurrency = (amount, options = {}) => {
  const value = amount === null || amount === undefined || isNaN(amount) ? 0 : amount;
  return getFormatter({ ...getCurrencyOptions(0), ...options }).format(value);
};

/**
 * An amount in a given currency (not the active one), e.g. the AUD price or an
 * invoice: "A$2.99" in en-AU, "2,99 AUD" in es. Two decimals.
 * @param {number} amount
 * @param {string} code - ISO 4217
 * @param {Intl.NumberFormatOptions} [options] - e.g. { currencyDisplay: 'narrowSymbol' }
 * @returns {string}
 */
export const formatMoneyIn = (amount, code, options = {}) => {
  const value = Number(amount) || 0;
  try {
    return new Intl.NumberFormat(active.locale, { style: 'currency', currency: code, minimumFractionDigits: 2, maximumFractionDigits: 2, ...options }).format(value);
  } catch {
    return `${value.toFixed(2)} ${code}`;
  }
};

/**
 * Formats an amount with 2 decimal places for precision display
 * @param {number} amount
 * @returns {string}
 */
export const formatCurrencyPrecise = (amount) => {
  return formatCurrency(amount, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

/**
 * Formats an amount keeping cents when it has them: 28.5 -> "$28.50", 30 -> "$30".
 * Use for pay rates and per-shift amounts, where the user compares the figure
 * against a payslip or an award rate (e.g. $30.13/h must not read "$30/h").
 * formatCurrency, which rounds to whole dollars, stays for large totals.
 * @param {number} amount
 * @returns {string}
 */
export const formatCurrencyExact = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return formatCurrency(0);
  }
  const hasCents = Math.round(Number(amount) * 100) % 100 !== 0;
  return hasCents ? formatCurrencyPrecise(amount) : formatCurrency(amount);
};

// Characters the standard PDF fonts (WinAnsi) can draw
const PDF_SAFE = /^[\x20-\x7E\xA0-\xFF€]*$/;

/**
 * formatCurrency for PDF exports: the special spaces Intl uses (fr, sv) become
 * normal spaces, and symbols the PDF fonts can't draw become the ISO code
 * ("INR 1,234.00").
 * @param {number} amount
 * @param {number} [fractionDigits=2]
 */
export const formatCurrencyForPdf = (amount, fractionDigits = 2) => {
  const digits = { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits };
  const clean = (text) => text.replace(/[\u00A0\u202F]/g, ' ');
  const withSymbol = clean(formatCurrency(amount, digits));
  return PDF_SAFE.test(withSymbol) ? withSymbol : clean(formatCurrency(amount, { ...digits, currencyDisplay: 'code' }));
};

/** Excel number format with the active currency symbol, e.g. "kr"#,##0.00 */
export const getExcelCurrencyFormat = () => `"${getCurrencySymbol().replace(/"/g, '')}"#,##0.00`;

/** Parses a typed amount, accepting a comma as decimal separator ("30,5"). NaN if empty. */
export const parseDecimal = (value) => parseFloat(value?.toString().replace(',', '.'));
