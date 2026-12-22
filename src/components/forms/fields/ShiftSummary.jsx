// src/components/forms/fields/ShiftSummary.jsx
// What the shift adds up to, next to the save button: paid time and an
// estimate of the pay (the same calculation the app uses everywhere).
// summary: { paidMinutes, breakMinutes, earnings, exact? } — exact (delivery: the
// amounts were typed in) drops the "≈" and says "worked" instead of "paid".

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { formatCurrencyExact } from '../../../utils/currency';

const formatMinutes = (m) => {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return min ? `${h}h ${String(min).padStart(2, '0')}m` : `${h}h`;
};

const ShiftSummary = ({ summary }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  if (!summary) return null;

  return (
    <div className="flex items-baseline gap-2 flex-wrap" aria-live="polite">
      <span className="text-base font-bold text-gray-900 dark:text-gray-100 tabular-nums">
        {t(summary.exact ? 'forms.fields.worked' : 'forms.fields.paid', { time: formatMinutes(summary.paidMinutes) })}
      </span>
      {summary.earnings > 0 && (
        <span className="text-base font-bold tabular-nums" style={{ color: colors.primaryText }}>
          {summary.exact ? '' : '≈ '}{formatCurrencyExact(summary.earnings)}
        </span>
      )}
      {summary.breakMinutes > 0 && (
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {t('forms.fields.breakDeducted', { n: summary.breakMinutes })}
        </span>
      )}
    </div>
  );
};

export default ShiftSummary;
