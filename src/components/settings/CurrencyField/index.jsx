// src/components/settings/CurrencyField/index.jsx
// Currency the user's amounts are shown in. "Automatic" follows the country
// (SE → SEK); any ISO 4217 currency can be picked instead. Amounts are never
// converted, only labelled. Saves on change.

import { useMemo } from 'react';
import { Banknote } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../../contexts/AppContext';
import { getCurrencyChoices, resolveCurrency } from '../../../constants/currencies';
import SettingsRow, { SettingsSelect } from '../SettingsRow';
import logger from '../../../utils/logger';

const CurrencyField = () => {
  const { t, i18n } = useTranslation();
  const { currencyCode, holidayCountry, savePreferences } = useApp();
  const countryCurrency = resolveCurrency(null, holidayCountry);
  const choices = useMemo(() => getCurrencyChoices(i18n.language), [i18n.language]);

  const handleChange = (e) => {
    savePreferences({ currencyCode: e.target.value || null })
      .catch((err) => logger.error('Could not save currency', err));
  };

  return (
    <SettingsRow
      icon={Banknote}
      title={t('settings.currency.label')}
      description={t('settings.currency.hint')}
      wide
      control={(
        <SettingsSelect id="settings-currency" aria-label={t('settings.currency.label')} value={currencyCode || ''} onChange={handleChange}>
          <option value="">{t('settings.rows.currencyAuto', { code: countryCurrency })}</option>
          {choices.map(({ code, name }) => (
            <option key={code} value={code}>{`${code} · ${name}`}</option>
          ))}
        </SettingsSelect>
      )}
    />
  );
};

export default CurrencyField;
