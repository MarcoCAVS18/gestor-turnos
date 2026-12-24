// src/components/stats/PayslipCalculations/PeriodPicker.jsx
// The one way to choose which payslip Calculations shows: arrows for the
// previous / next pay period and a native list for jumping to any of them.
// Payslips come newest first, so "previous" moves down the list.

import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useDateLocale } from '../../../hooks/useDateLocale';
import { formatPeriodShort } from '../PayslipCard/helpers';

const ArrowButton = ({ onClick, disabled, label, children }) => {
  const colors = useThemeColors();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center transition-opacity disabled:opacity-30"
      style={{ backgroundColor: colors.transparent10, color: colors.primaryText }}
    >
      {children}
    </button>
  );
};

const PeriodPicker = ({ payslips, selectedId, onSelect }) => {
  const { t } = useTranslation();
  const locale = useDateLocale();
  const index = payslips.findIndex((p) => p.id === selectedId);
  const selected = payslips[index];
  if (!selected) return null;

  const label = (p) => formatPeriodShort(p.periodStart, p.periodEnd, locale, { withYear: true });

  return (
    <div className="flex items-center gap-2">
      <ArrowButton
        onClick={() => onSelect(payslips[index + 1].id)}
        disabled={index >= payslips.length - 1}
        label={t('payslipCalc.picker.previous')}
      >
        <ChevronLeft size={18} />
      </ArrowButton>

      <label className="relative flex-1 min-w-0 text-center">
        <span className="sr-only">{t('payslipCalc.picker.label')}</span>
        <select
          value={selectedId}
          onChange={(e) => onSelect(e.target.value)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        >
          {payslips.map((p) => (
            <option key={p.id} value={p.id}>
              {label(p)}{p.employer ? ` · ${p.employer}` : ''}
            </option>
          ))}
        </select>
        <span className="flex items-center justify-center gap-1 text-base font-semibold text-gray-900 dark:text-white" aria-hidden="true">
          <span className="truncate">{label(selected)}</span>
          {payslips.length > 1 && <ChevronDown size={16} className="shrink-0 text-gray-400" />}
        </span>
        <span className="block text-xs text-gray-500 dark:text-slate-400 truncate" aria-hidden="true">
          {[selected.employer, t('payslipCalc.picker.position', { n: index + 1, count: payslips.length })].filter(Boolean).join(' · ')}
        </span>
      </label>

      <ArrowButton
        onClick={() => onSelect(payslips[index - 1].id)}
        disabled={index <= 0}
        label={t('payslipCalc.picker.next')}
      >
        <ChevronRight size={18} />
      </ArrowButton>
    </div>
  );
};

export default PeriodPicker;
