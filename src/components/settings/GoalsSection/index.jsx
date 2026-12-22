// src/components/settings/GoalsSection/index.jsx
// Weekly hours goal (shown in Stats): presets or a custom number. Saves by itself.

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Target } from 'lucide-react';
import { useApp } from '../../../contexts/AppContext';
import { useAutoSave } from '../../../hooks/useAutoSave';
import SettingsRow from '../SettingsRow';
import ChipGroup from '../../forms/fields/ChipGroup';
import { useThemeColors } from '../../../hooks/useThemeColors';

const PRESETS = [20, 38, 40, 50];
const NONE = 'none';
const round1 = (n) => Math.round(n * 10) / 10;

const GoalsSection = () => {
  const { t } = useTranslation();
  const { weeklyHoursGoal, updateWeeklyHoursGoal } = useApp();
  const colors = useThemeColors();
  const [goal, setGoal] = useState(weeklyHoursGoal || null);

  useEffect(() => {
    setGoal(weeklyHoursGoal || null);
  }, [weeklyHoursGoal]);

  const status = useAutoSave(goal, {
    isDirty: (goal || null) !== (weeklyHoursGoal || null),
    validate: (value) => (value !== null && (value <= 0 || value > 168) ? t('settings.rows.goalRange') : null),
    save: (value) => updateWeeklyHoursGoal(value),
  });

  const options = [
    { value: NONE, label: t('settings.rows.goalNone') },
    ...PRESETS.map((hours) => ({ value: hours, label: `${hours}h` })),
  ];

  return (
    <SettingsRow
      anchor="goals"
      icon={Target}
      title={t('settings.goals.title')}
      description={t('settings.goals.trackInStats')}
      status={status}
      value={goal ? t('settings.rows.goalValue', { hours: goal }) : t('settings.rows.goalNone')}
      detail={(
        <div className="space-y-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('settings.goals.tipDescription')}</p>
          <ChipGroup
            options={options}
            value={goal === null ? NONE : goal}
            onChange={(v) => setGoal(v === NONE ? null : v)}
            ariaLabel={t('settings.goals.title')}
          />
          <label className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <input
              type="number"
              inputMode="decimal"
              min="1"
              max="168"
              step="0.5"
              value={goal && !PRESETS.includes(goal) ? goal : ''}
              onChange={(e) => {
                const n = parseFloat(e.target.value);
                setGoal(Number.isNaN(n) ? null : n);
              }}
              placeholder={t('settings.rows.goalCustom')}
              aria-label={t('settings.goals.orCustomHours')}
              className="w-24 min-h-[40px] px-3 rounded-full border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2"
            />
            {t('settings.goals.hoursPerWeek')}
          </label>
          {goal > 0 && (
            <div className="flex flex-wrap gap-x-4 gap-y-1 p-3 rounded-xl text-sm font-medium" style={{ backgroundColor: colors.transparent5, color: colors.primaryText }}>
              <span>{t('settings.rows.goalDaily', { hours: round1(goal / 7) })}</span>
              <span>{t('settings.rows.goalWeekday', { hours: round1(goal / 5) })}</span>
            </div>
          )}
        </div>
      )}
    />
  );
};

export default GoalsSection;
