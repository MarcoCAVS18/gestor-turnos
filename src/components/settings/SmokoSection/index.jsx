// src/components/settings/SmokoSection/index.jsx
// Default unpaid break ("smoko") for new shifts, picked with the same chips as
// the shift form ("No break" = off) or any number of minutes; each shift can
// still change it. The detail explains it and shows what it does. Saves by itself.

import { useEffect, useState } from 'react';
import { Coffee } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../../contexts/AppContext';
import { useAutoSave } from '../../../hooks/useAutoSave';
import SettingsRow from '../SettingsRow';
import BreakChips from '../../forms/fields/BreakChips';
import { useThemeColors } from '../../../hooks/useThemeColors';

const EXAMPLE_SHIFT = 8 * 60;

// 30 → "30 min", 450 → "7 h 30 min", 480 → "8 h"
const formatMinutes = (mins) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
};

const SmokoSection = () => {
  const { t } = useTranslation();
  const { smokoEnabled = false, smokoMinutes = 30, savePreferences } = useApp();
  const colors = useThemeColors();
  const [enabled, setEnabled] = useState(smokoEnabled);
  const [minutes, setMinutes] = useState(smokoMinutes || 30);
  const [custom, setCustom] = useState('');
  // Same chips as the shift form: "No break" turns it off, minutes turn it on
  const current = enabled ? minutes : 0;
  const choose = (m) => {
    setEnabled(m > 0);
    if (m > 0) setMinutes(m);
  };

  useEffect(() => {
    setEnabled(smokoEnabled);
    if (smokoMinutes) setMinutes(smokoMinutes);
  }, [smokoEnabled, smokoMinutes]);

  const status = useAutoSave({ enabled, minutes }, {
    isDirty: enabled !== smokoEnabled || (enabled && minutes !== smokoMinutes),
    validate: (v) => (v.enabled && (v.minutes < 5 || v.minutes > 120) ? t('settings.rows.smokoRange') : null),
    save: (v) => savePreferences({ smokoEnabled: v.enabled, smokoMinutes: v.enabled ? v.minutes : 0 }),
  });

  return (
    <SettingsRow
      anchor="smoko-section"
      icon={Coffee}
      title={t('settings.smoko.title')}
      description={t('settings.smoko.autoDeduct')}
      status={status}
      value={enabled ? formatMinutes(minutes) : t('settings.rows.off')}
      detail={(
        <div className="space-y-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            <span className="font-semibold">{t('settings.smoko.whatIsThis')}</span> {t('settings.smoko.description')}
          </p>
          <div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">{t('settings.rows.smokoDefault')}</p>
            <div className="flex flex-wrap items-center gap-2">
              <BreakChips value={current} onChange={choose} ariaLabel={t('settings.smoko.breakDuration')} />
              <label className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <input
                  type="number"
                  inputMode="numeric"
                  min="5"
                  max="120"
                  value={custom}
                  onChange={(e) => {
                    setCustom(e.target.value);
                    const n = parseInt(e.target.value, 10);
                    if (n) choose(n);
                  }}
                  onBlur={() => setCustom('')}
                  placeholder={t('settings.rows.smokoCustom')}
                  aria-label={t('settings.smoko.minutes')}
                  className="w-24 min-h-[40px] px-3 rounded-full border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2"
                />
                {t('settings.smoko.minutes')}
              </label>
            </div>
          </div>
          {enabled && minutes >= 5 && minutes <= 120 && (
            <p className="flex items-center gap-2 p-3 rounded-xl text-sm" style={{ backgroundColor: colors.transparent5, color: colors.primaryText }}>
              <Coffee size={15} className="flex-shrink-0" />
              {t('settings.rows.smokoExample', { shift: formatMinutes(EXAMPLE_SHIFT), paid: formatMinutes(EXAMPLE_SHIFT - minutes) })}
            </p>
          )}
        </div>
      )}
    />
  );
};

export default SmokoSection;
