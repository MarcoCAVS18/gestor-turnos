// src/components/onboarding/WelcomeFlow/PurposeStep.jsx
// "What do you want Orary for?" — multi-select. Decides which questions come
// next (the visa ones only for people counting days for a 2nd or 3rd visa). Picking the
// visa also asks which one: the 2nd or the 3rd Working Holiday visa.

import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Wallet, Plane, Bike, Check } from 'lucide-react';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { PURPOSES } from '../../../hooks/useWelcomeFlow';
import SegmentedControl from '../../ui/SegmentedControl';

const ICONS = { shifts: Wallet, visa: Plane, delivery: Bike };

const PurposeStep = ({ value, onChange, visaYear, onVisaYearChange }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  // Picking the visa adds a question under the options: bring it into view
  // on small screens, where it would open below the fold
  const wantsVisa = value.includes('visa');
  const visaYearRef = useRef(null);
  useEffect(() => {
    if (wantsVisa) visaYearRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }, [wantsVisa]);

  const toggle = (key) => {
    onChange(value.includes(key) ? value.filter((k) => k !== key) : [...value, key]);
  };

  return (
    <div className="space-y-3" role="group" aria-label={t('welcome.purpose.title')}>
      {PURPOSES.map((key) => {
        const Icon = ICONS[key];
        const selected = value.includes(key);
        return (
          <button
            key={key}
            type="button"
            aria-pressed={selected}
            onClick={() => toggle(key)}
            className={`w-full flex items-center gap-3 text-left p-4 rounded-2xl border-2 transition-colors ${
              selected ? '' : 'border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600'
            }`}
            style={selected ? { borderColor: colors.primary, backgroundColor: colors.transparent10 } : undefined}
          >
            <span
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: colors.transparent10, color: colors.primaryText }}
            >
              <Icon size={20} />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block font-semibold text-gray-900 dark:text-gray-100">{t(`welcome.purpose.${key}.title`)}</span>
              <span className="block text-sm text-gray-500 dark:text-gray-400">{t(`welcome.purpose.${key}.desc`)}</span>
            </span>
            <span
              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selected ? 'text-white' : 'border-gray-300 dark:border-slate-600'}`}
              style={selected ? { backgroundColor: colors.primary, borderColor: colors.primary } : undefined}
            >
              {selected && <Check size={14} />}
            </span>
          </button>
        );
      })}

      {wantsVisa && (
        <div ref={visaYearRef} className="pt-1">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">{t('welcome.visaYear.label')}</p>
          <SegmentedControl
            ariaLabel={t('welcome.visaYear.label')}
            value={visaYear}
            onChange={onVisaYearChange}
            options={[
              { value: 1, label: t('welcome.visaYear.second') },
              { value: 2, label: t('welcome.visaYear.third') },
            ]}
          />
        </div>
      )}
    </div>
  );
};

export default PurposeStep;
