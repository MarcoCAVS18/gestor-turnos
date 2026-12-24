// src/components/alerts/DeleteAlert/WorkDeleteSummary.jsx
// What goes away with a job: its rates and, above all, its shifts.

import React from 'react';
import { useTranslation } from 'react-i18next';
import { formatCurrencyExact } from '../../../utils/currency';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { readableTextVars } from '../../../utils/colorUtils';

const EXTRA_RATES = [
  { key: 'night', label: 'cards.work.night' },
  { key: 'saturday', label: 'cards.work.saturday' },
  { key: 'sunday', label: 'cards.work.sunday' },
  { key: 'holidays', label: 'cards.work.holiday' },
];

// Full class names so Tailwind keeps them
const COLS = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3' };

const WorkDeleteSummary = ({ work, shiftsCount = 0 }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  if (!work) return null;

  const workColor = work.color || work.avatarColor || colors.primary;
  const isDelivery = work.type === 'delivery';
  const baseRate = work.baseRate || work.salary || 0;
  const rates = isDelivery ? [] : [
    { key: 'base', label: t('alerts.delete.baseRate'), value: baseRate },
    ...EXTRA_RATES.map((r) => ({ key: r.key, label: t(r.label), value: work.rates?.[r.key] })),
  ].filter((r) => r.value);
  const meta = isDelivery ? [work.platform, work.vehicle].filter(Boolean).join(' · ') : '';

  return (
    <div className="mb-4 space-y-3">
      <div className="text-center">
        <p className="font-semibold text-gray-900 dark:text-gray-100">{work.name}</p>
        {meta && <p className="text-sm text-gray-500 dark:text-gray-400">{meta}</p>}
      </div>

      {rates.length > 0 && (
        <div className={`grid gap-1.5 ${COLS[Math.min(rates.length, 3)]}`}>
          {rates.map(({ key, label, value }) => (
            <div key={key} className="rounded-lg bg-gray-50 dark:bg-white/5 px-2 py-1.5 text-center">
              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">{label}</p>
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 tabular-nums">
                {formatCurrencyExact(value)}{t('cards.work.perHour')}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-baseline justify-center gap-2 rounded-lg border border-gray-200 dark:border-slate-700 py-2.5">
        <span className="text-3xl font-bold tabular-nums text-readable" style={readableTextVars(workColor)}>
          {shiftsCount}
        </span>
        <span className="text-sm text-gray-600 dark:text-gray-300">
          {t('alerts.delete.shiftsGoing', { count: shiftsCount })}
        </span>
      </div>
    </div>
  );
};

export default WorkDeleteSummary;
