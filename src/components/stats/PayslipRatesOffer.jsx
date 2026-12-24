// src/components/stats/PayslipRatesOffer.jsx
// The payslip's rates next to the job's, so the user decides whether the job
// uses them. Two forms of the same block:
//   - onApply: a button ("Use these rates in Compass Group"), in Calculations
//   - onToggle: a checkbox, in the shift generator, applied on confirm
// Rows: "Saturday   $26.11 → $39.17". `current` absent (a new job): only the
// payslip rate is shown.

import { useTranslation } from 'react-i18next';
import Button from '../ui/Button';
import { useThemeColors } from '../../hooks/useThemeColors';

const SLOT_LABEL = { day: 'day', afternoon: 'afternoon', night: 'night', saturday: 'saturday', sunday: 'sunday', holidays: 'holiday' };

const PayslipRatesOffer = ({
  changes,
  formatMoney,
  title,
  workName,
  onApply,
  applying = false,
  checked,
  onToggle,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  if (!changes || changes.length === 0) return null;

  return (
    <div className="rounded-xl border border-gray-200 dark:border-slate-700 p-3">
      {onToggle ? (
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => onToggle(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 shrink-0"
            style={{ accentColor: colors.primary }}
          />
          <span className="text-sm font-medium text-gray-900 dark:text-white">{title}</span>
        </label>
      ) : (
        <p className="text-sm font-medium text-gray-900 dark:text-white">{title}</p>
      )}

      <dl className="mt-2 space-y-1">
        {changes.map((c) => (
          <div key={c.slot} className="flex items-baseline justify-between gap-3 text-sm">
            <dt className="text-gray-600 dark:text-slate-300">{t(`report.rates.${SLOT_LABEL[c.slot]}`)}</dt>
            <dd className="tabular-nums shrink-0">
              {c.current !== undefined && (
                <>
                  <span className="text-gray-400 dark:text-slate-500 line-through">{formatMoney(c.current)}</span>
                  <span className="text-gray-400 dark:text-slate-500 mx-1.5" aria-hidden="true">→</span>
                </>
              )}
              <span className="font-semibold text-gray-900 dark:text-white">{formatMoney(c.suggested)}</span>
            </dd>
          </div>
        ))}
      </dl>

      {onApply && (
        <Button
          onClick={onApply}
          loading={applying}
          themeColor={colors.primary}
          size="sm"
          className="w-full mt-3"
        >
          {t('payslipRates.apply', { name: workName })}
        </Button>
      )}
    </div>
  );
};

export default PayslipRatesOffer;
