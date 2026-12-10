// src/components/stats/PayslipCalculations/PayPeriods.jsx
// Every payslip as one compact row (newest first): period, employer, hours,
// take-home and a dot for shift coverage. Tapping a row selects that payslip
// in TakeHomeHero; tapping the selected row again goes back to "all".

import { useTranslation } from 'react-i18next';
import { Calendar } from 'lucide-react';
import Card from '../../ui/Card';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { formatPeriodShort } from '../PayslipCard/helpers';

const COVERAGE_DOT = {
  full: 'bg-emerald-500',
  partial: 'bg-amber-500',
  empty: 'bg-gray-300 dark:bg-slate-600',
};

const PayPeriods = ({ payslips, selectedId, onSelect, coverageByPayslipId = {}, formatMoney }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  return (
    <Card className="p-0 overflow-hidden">
      <div className="flex items-center gap-3 px-5 pt-5 pb-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: colors.transparent10 }}>
          <Calendar size={15} style={{ color: colors.primary }} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">{t('payslipCalc.periods.title')}</p>
          <p className="text-xs text-gray-500 dark:text-slate-400">{t('payslipCalc.periods.subtitle', { count: payslips.length })}</p>
        </div>
      </div>

      <ul className="divide-y divide-gray-100 dark:divide-slate-800">
        {payslips.map((p) => {
          const active = p.id === selectedId;
          const status = coverageByPayslipId[p.id]?.status;
          const net = (Number(p.gross) || 0) - (Number(p.tax) || 0);
          return (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => onSelect(active ? 'all' : p.id)}
                aria-pressed={active}
                className="w-full flex items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-gray-50 dark:hover:bg-slate-800/50"
                style={active ? { backgroundColor: colors.transparent10 } : undefined}
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${status ? COVERAGE_DOT[status] : 'bg-transparent'}`}
                  title={status ? t(`payslip.coverage.status.${status}`) : undefined}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {formatPeriodShort(p.periodStart, p.periodEnd)}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
                    {[p.employer, p.hours > 0 ? `${p.hours} h` : null].filter(Boolean).join(' · ') || t('payslip.manualEntry')}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold tabular-nums" style={{ color: active ? colors.primary : undefined }}>
                    {formatMoney(net)}
                  </p>
                  <p className="text-[11px] text-gray-400 dark:text-slate-500 tabular-nums">
                    {t('payslipCalc.periods.grossShort', { amount: formatMoney(p.gross) })}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
};

export default PayPeriods;
