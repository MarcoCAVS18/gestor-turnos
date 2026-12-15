// src/components/settings/CurrencyField/index.jsx
// Currency the user's amounts are shown in. "Automatic" follows the country
// (SE → SEK); any ISO 4217 currency can be picked instead. Amounts are never
// converted, only labelled. Saves on change.

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../../contexts/AppContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { getCurrencyChoices, resolveCurrency } from '../../../constants/currencies';
import logger from '../../../utils/logger';

const CurrencyField = () => {
  const { t, i18n } = useTranslation();
  const colors = useThemeColors();
  const { currencyCode, holidayCountry, savePreferences } = useApp();
  const countryCurrency = resolveCurrency(null, holidayCountry);
  const choices = useMemo(() => getCurrencyChoices(i18n.language), [i18n.language]);
  const nameOf = (code) => choices.find((c) => c.code === code)?.name || code;

  const handleChange = (e) => {
    savePreferences({ currencyCode: e.target.value || null })
      .catch((err) => logger.error('Could not save currency', err));
  };

  return (
    <div>
      <label htmlFor="settings-currency" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
        {t('settings.currency.label')}
      </label>
      <select
        id="settings-currency"
        value={currencyCode || ''}
        onChange={handleChange}
        className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 dark:bg-slate-700 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-opacity-50 transition-all"
        style={{ '--tw-ring-color': colors.primary }}
      >
        <option value="">
          {t('settings.currency.automatic', { currency: `${nameOf(countryCurrency)} (${countryCurrency})` })}
        </option>
        {choices.map(({ code, name }) => (
          <option key={code} value={code}>{`${name} (${code})`}</option>
        ))}
      </select>
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t('settings.currency.hint')}</p>
    </div>
  );
};

export default CurrencyField;
