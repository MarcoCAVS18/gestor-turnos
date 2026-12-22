import { resolveCurrency, getCurrencyForCountry, getCurrencyChoices, DEFAULT_CURRENCY } from '../currencies';
import { setCurrencyFormat, formatCurrency, formatCurrencyExact, getCurrencySymbol } from '../../utils/currency';

describe('currencies', () => {
  it('resolves the choice, then the country, then the default', () => {
    expect(resolveCurrency('EUR', 'SE')).toBe('EUR');
    expect(resolveCurrency(null, 'se')).toBe('SEK');
    expect(resolveCurrency(null, 'ZZ')).toBe(DEFAULT_CURRENCY);
    expect(resolveCurrency(null, null)).toBe(DEFAULT_CURRENCY);
    expect(getCurrencyForCountry('AR')).toBe('ARS');
  });

  it('lists currencies with names in the user language', () => {
    const choices = getCurrencyChoices('es');
    expect(choices.length).toBeGreaterThan(100);
    expect(choices.find((c) => c.code === 'SEK').name).toMatch(/corona sueca/i);
  });
});

describe('formatters follow the active currency', () => {
  afterEach(() => setCurrencyFormat({ code: 'AUD', locale: 'en-AU' }));

  it('keeps the historical AUD look by default', () => {
    expect(formatCurrency(1234)).toBe('$1,234');
    expect(formatCurrencyExact(30.13)).toBe('$30.13');
    expect(formatCurrency(NaN)).toBe('$0');
  });

  it('labels amounts in SEK / EUR without converting them', () => {
    setCurrencyFormat({ code: 'SEK', locale: 'sv-SE' });
    expect(formatCurrency(1234).replace(/\s/g, ' ')).toBe('1 234 kr');
    expect(getCurrencySymbol()).toBe('kr');
    setCurrencyFormat({ code: 'EUR', locale: 'es-ES' });
    expect(formatCurrencyExact(28.5).replace(/\s/g, ' ')).toBe('28,50 €');
  });
});

describe('symbol of a given currency', () => {
  it('does not depend on the active one', () => {
    expect(getCurrencySymbol('SEK')).toMatch(/^kr$/i); // "Kr" in English, "kr" in Swedish (CLDR)
    expect(getCurrencySymbol('EUR')).toBe('€');
    expect(getCurrencySymbol()).toBe('$');
  });
});

describe('coverage', () => {
  it('every country with supported holidays has a currency', async () => {
    // eslint-disable-next-line global-require
    const { getAvailableCountries, loadHolidays } = require('../../services/holidayService');
    expect(getAvailableCountries()).toEqual([]); // loaded on demand, not with the app
    await loadHolidays();
    const countries = getAvailableCountries();
    expect(countries.length).toBeGreaterThan(100);
    const missing = countries.map((c) => c.code).filter((code) => !getCurrencyForCountry(code));
    expect(missing).toEqual([]);
  });
});
