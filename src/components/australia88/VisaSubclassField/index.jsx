// src/components/australia88/VisaSubclassField/index.jsx
// Which Working Holiday visa the user holds: 417 (Working Holiday) or 462
// (Work and Holiday). Specified work differs: the 462 only counts fishing and
// tree farming in northern Australia and never counts mining. Saved as
// settings.australia88Subclass and used by the job postcode check (F-3).

import { useTranslation } from 'react-i18next';
import { useApp } from '../../../contexts/AppContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { SUBCLASSES } from '../../../data/specifiedWorkPostcodes';
import logger from '../../../utils/logger';

const VisaSubclassField = ({ className = '' }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { australia88Subclass, savePreferences } = useApp();

  const choose = (value) => {
    if (value === australia88Subclass) return;
    savePreferences({ australia88Subclass: value }).catch((err) =>
      logger.error('Error saving visa subclass:', err)
    );
  };

  return (
    <div className={className}>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2">
        {t('australia88.subclass.label')}
      </p>
      <div role="radiogroup" aria-label={t('australia88.subclass.label')} className="grid grid-cols-2 gap-2">
        {SUBCLASSES.map((code) => {
          const selected = code === australia88Subclass;
          return (
            <button
              key={code}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => choose(code)}
              className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                selected ? '' : 'border-gray-200 dark:border-slate-700 hover:border-gray-300'
              }`}
              style={selected ? { borderColor: colors.primary, backgroundColor: `${colors.primary}0D` } : undefined}
            >
              <span className="block text-sm font-bold" style={selected ? { color: colors.primaryText } : undefined}>
                {code}
              </span>
              <span className="block text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {t(`australia88.subclass.desc${code}`)}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">{t('australia88.subclass.hint')}</p>
    </div>
  );
};

export default VisaSubclassField;
