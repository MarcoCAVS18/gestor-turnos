// src/constants/currencies.js
// Which currency each country uses. Amounts in Orary are never converted:
// the currency is only how the user's own figures are labelled.
//
// Country → currency comes from country-to-currency (generated from Unicode
// CLDR, ~250 countries); the list, names and symbols come from Intl.

import countryToCurrency from 'country-to-currency';

// Labels used before the user picks a country (and the app's origin)
export const DEFAULT_CURRENCY = 'AUD';

/** Every currency of the map, alphabetically, for the Settings select. */
export const CURRENCY_CODES = [...new Set(Object.values(countryToCurrency))].sort();

/** @returns {string|null} ISO 4217 code, or null for an unknown country */
// Holiday regions date-holidays lists as countries but CLDR doesn't
const EXTRA_COUNTRIES = { IC: 'EUR' }; // Canary Islands

export const getCurrencyForCountry = (country) => {
  if (!country) return null;
  const code = country.toUpperCase();
  return countryToCurrency[code] || EXTRA_COUNTRIES[code] || null;
};

/**
 * The currency to use: the user's explicit choice, else the one of their
 * country, else DEFAULT_CURRENCY.
 */
export const resolveCurrency = (chosen, country) => chosen || getCurrencyForCountry(country) || DEFAULT_CURRENCY;

/**
 * Every ISO 4217 currency the device knows (about 160+), with its name in
 * the given language, sorted by name. Falls back to the codes of the map on
 * engines without Intl.supportedValuesOf.
 * @param {string} locale - e.g. 'es'
 * @returns {{code: string, name: string}[]}
 */
export const getCurrencyChoices = (locale) => {
  let codes;
  try { codes = Intl.supportedValuesOf('currency'); } catch { codes = CURRENCY_CODES; }
  let names;
  try { names = new Intl.DisplayNames([locale], { type: 'currency' }); } catch { names = null; }
  return codes
    .map((code) => ({ code, name: names?.of(code) || code }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
};
