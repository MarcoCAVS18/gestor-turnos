// src/components/settings/PreferencesSection/index.jsx
// Default tax/deduction % (and per job, with 2+ jobs). Saves by itself.

import { useState, useEffect, useMemo } from 'react';
import { Info, Receipt } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../../contexts/AppContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useWorks } from '../../../hooks/useWorks';
import SettingsRow from '../SettingsRow';
import MoneyInput from '../../forms/fields/MoneyInput';
import { useAutoSave } from '../../../hooks/useAutoSave';
import { parseDecimal } from '../../../utils/currency';
import Popover from '../../ui/Popover';
import WorkAvatar from '../../work/WorkAvatar';

const PreferencesSection = () => {
  const { t } = useTranslation();
  const {
    defaultDiscount,
    taxesPerWork,
    savePreferences
  } = useApp();
  const { allWorks } = useWorks();

  const colors = useThemeColors();

  const [defaultTax, setDefaultTax] = useState(defaultDiscount || 0);
  const [localTaxes, setLocalTaxes] = useState({});
  const [showPerJob, setShowPerJob] = useState(false);

  const traditionalWorks = useMemo(() =>
    (allWorks || []).filter(w => w.type === 'regular'),
    [allWorks]
  );

  useEffect(() => {
    setDefaultTax(defaultDiscount || 0);
  }, [defaultDiscount]);

  useEffect(() => {
    const initialTaxes = {};
    traditionalWorks.forEach(work => {
      initialTaxes[work.id] = taxesPerWork[work.id] ?? defaultDiscount ?? 0;
    });
    setLocalTaxes(initialTaxes);
  }, [traditionalWorks, taxesPerWork, defaultDiscount]);

  const isDirty = defaultTax !== (defaultDiscount || 0)
    || traditionalWorks.some((work) => (taxesPerWork[work.id] ?? defaultDiscount ?? 0) !== localTaxes[work.id]);

  const status = useAutoSave({ defaultTax, localTaxes }, {
    isDirty,
    validate: ({ defaultTax: tax }) => (tax < 0 || tax > 100 ? t('settings.rows.taxRange') : null),
    save: ({ defaultTax: tax, localTaxes: perJob }) => savePreferences({ defaultDiscount: tax, taxesPerWork: perJob }),
  });

  const toPercent = (value) => {
    const n = parseDecimal(value);
    return Number.isNaN(n) ? 0 : n;
  };

  const popoverContent = (
    <div className="p-2 max-w-xs">
      <p className="text-sm text-gray-600 dark:text-slate-300 mb-2">
        {t('settings.preferences.taxPopover.description')}
      </p>
      <ul className="text-xs text-gray-500 dark:text-slate-400 list-disc pl-4 space-y-1">
        <li>{t('settings.preferences.taxPopover.taxes')}</li>
        <li>{t('settings.preferences.taxPopover.socialSecurity')}</li>
        <li>{t('settings.preferences.taxPopover.otherDeductions')}</li>
      </ul>
      <p className="text-xs text-gray-400 dark:text-slate-500 mt-3 border-t border-gray-100 dark:border-slate-600 pt-2">
        {t('settings.preferences.taxPopover.note')}
      </p>
    </div>
  );

  const percentInput = (id, value, onChange) => (
    <div className="w-24">
      <MoneyInput id={id} value={String(value)} onChange={(v) => onChange(toPercent(v))} prefix={null} suffix="%" placeholder="15" />
    </div>
  );

  return (
    <SettingsRow
      icon={Receipt}
      title={t('settings.rows.taxTitle')}
      description={t('settings.preferences.taxDefault')}
      status={status}
      control={percentInput('settings-default-tax', defaultTax, setDefaultTax)}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Popover content={popoverContent} title={t('settings.preferences.taxHelp')} position="top" trigger="click">
          <button type="button" className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: colors.primaryText }}>
            <Info size={13} />
            {t('settings.preferences.taxHelp')}
          </button>
        </Popover>
        {traditionalWorks.length > 1 && (
          <button
            type="button"
            onClick={() => setShowPerJob((v) => !v)}
            aria-expanded={showPerJob}
            className="text-xs font-medium"
            style={{ color: colors.primaryText }}
          >
            {showPerJob ? t('settings.preferences.hideRates') : t('settings.preferences.configureRates')}
          </button>
        )}
      </div>

      {showPerJob && traditionalWorks.length > 1 && (
        <div className="mt-3 space-y-2">
          {traditionalWorks.map((work) => (
            <div key={work.id} className="flex items-center gap-3">
              <WorkAvatar name={work.name} color={work.color} size="sm" />
              <span className="flex-1 min-w-0 truncate text-sm text-gray-700 dark:text-gray-200">{work.name}</span>
              {percentInput(`settings-tax-${work.id}`, localTaxes[work.id] ?? 0, (v) => setLocalTaxes((prev) => ({ ...prev, [work.id]: v })))}
            </div>
          ))}
        </div>
      )}
    </SettingsRow>
  );
};

export default PreferencesSection;
