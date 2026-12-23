// src/components/onboarding/WelcomeFlow/FirstWorkStep.jsx
// First job in two fields. Visa people also say whether it counts for the
// 88/179 days and where it is, with the live specified-work check.
// The rate shows the currency of the country picked in the previous step.

import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../../../hooks/useThemeColors';
import ThemeInput from '../../ui/ThemeInput';
import Switch from '../../ui/Switch';
import MoneyInput from '../../forms/fields/MoneyInput';
import SpecifiedWorkFields from '../../australia88/SpecifiedWorkFields';
import { getCurrencySymbol } from '../../../utils/currency';
import { resolveCurrency } from '../../../constants/currencies';

const labelClass = 'block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2';

const FirstWorkStep = ({ draft, onChange, withVisa, country }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const set = (field, value) => onChange({ ...draft, [field]: value });

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="welcome-work-name" className={labelClass}>{t('forms.work.name')}</label>
        <ThemeInput
          id="welcome-work-name"
          type="text"
          value={draft.name}
          onChange={(e) => set('name', e.target.value)}
          className="rounded-xl p-3 text-base"
          placeholder={t('welcome.work.namePlaceholder')}
          autoComplete="organization"
        />
      </div>

      <div>
        <p className={labelClass}>{t('forms.work.baseHourlyRate')}</p>
        <MoneyInput
          id="welcome-work-rate"
          value={draft.baseRate}
          onChange={(v) => set('baseRate', v)}
          prefix={getCurrencySymbol(resolveCurrency(null, country))}
          suffix={t('cards.work.perHour')}
          size="lg"
        />
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{t('welcome.work.rateHint')}</p>
      </div>

      {withVisa && (
        <div className="rounded-2xl border p-4 space-y-3" style={{ borderColor: colors.transparent20 }}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{t('welcome.work.visaTitle')}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{t('welcome.work.visaDesc')}</p>
            </div>
            <Switch checked={draft.australia88Eligible} onChange={(v) => set('australia88Eligible', v)} label={t('welcome.work.visaTitle')} />
          </div>
          {draft.australia88Eligible && (
            <SpecifiedWorkFields
              idPrefix="welcome"
              postcode={draft.australia88Postcode}
              industry={draft.australia88Industry}
              onChange={set}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default FirstWorkStep;
