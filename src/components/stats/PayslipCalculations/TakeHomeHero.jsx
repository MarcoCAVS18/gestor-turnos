// src/components/stats/PayslipCalculations/TakeHomeHero.jsx
// Top card of Statistics > Payslips > Calculations.
// A row of period chips ("All" + one per payslip, newest first) picks what the
// card shows: take-home pay as the headline, a gross bar split into take-home
// and tax, and take-home per hour.

import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Briefcase } from 'lucide-react';
import Card from '../../ui/Card';
import AnimatedNumber from '../../ui/AnimatedNumber';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { formatPeriodShort } from '../PayslipCard/helpers';

const money = (currency, decimals) => ({
  style: 'currency',
  currency,
  minimumFractionDigits: decimals,
  maximumFractionDigits: decimals,
});

const Chip = ({ active, onClick, children, color }) => {
  const ref = useRef(null);
  // Keep the selected chip visible when it's chosen from the list below
  useEffect(() => {
    if (active && ref.current?.parentElement) {
      const row = ref.current.parentElement;
      const el = ref.current;
      const left = el.offsetLeft - row.offsetLeft - (row.clientWidth - el.offsetWidth) / 2;
      row.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    }
  }, [active]);
  return (
  <button
    ref={ref}
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors ${
      active
        ? 'text-white border-transparent'
        : 'text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800'
    }`}
    style={active ? { backgroundColor: color } : undefined}
  >
    {children}
  </button>
  );
};

const TakeHomeHero = ({ payslips, selectedId, onSelect, data, currencyCode = 'AUD', employer }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  const gross = Number(data?.gross) || 0;
  const tax = Number(data?.tax) || 0;
  const net = Number(data?.net) || 0;
  const hours = Number(data?.hours) || 0;
  const netPct = gross > 0 ? Math.max(0, Math.min(100, (net / gross) * 100)) : 0;
  const taxPct = gross > 0 ? (tax / gross) * 100 : 0;
  const perHour = hours > 0 ? net / hours : null;
  const showChips = payslips.length > 1;

  return (
    <Card className="p-5 space-y-5">
      {showChips && (
        <div className="-mx-5 px-5 flex gap-2 overflow-x-auto no-scrollbar" role="group" aria-label={t('payslipCalc.hero.periods')}>
          <Chip active={selectedId === 'all'} onClick={() => onSelect('all')} color={colors.primary}>
            {t('payslipCalc.hero.all', { count: payslips.length })}
          </Chip>
          {payslips.map((p) => (
            <Chip key={p.id} active={selectedId === p.id} onClick={() => onSelect(p.id)} color={colors.primary}>
              {formatPeriodShort(p.periodStart, p.periodEnd)}
            </Chip>
          ))}
        </div>
      )}

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-slate-400">
          {t('payslipCalc.hero.takeHome')}
        </p>
        <AnimatedNumber
          value={net}
          format={money(currencyCode, 2)}
          className="block text-4xl font-bold mt-1 tabular-nums"
          style={{ color: colors.primary }}
        />
        <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 min-w-0">
          {employer ? (
            <>
              <Briefcase size={12} className="shrink-0" />
              <span className="truncate">{employer}</span>
            </>
          ) : (
            selectedId === 'all' && t('payslipCalc.hero.allPeriods', { count: payslips.length })
          )}
        </p>
      </div>

      {/* Gross split: take-home vs tax */}
      <div>
        <div
          className="h-2.5 w-full rounded-full overflow-hidden flex bg-gray-200 dark:bg-slate-700"
          role="img"
          aria-label={t('payslipCalc.hero.splitLabel', { net: netPct.toFixed(0), tax: taxPct.toFixed(0) })}
        >
          <div className="h-full transition-all duration-500" style={{ width: `${netPct}%`, backgroundColor: colors.primary }} />
        </div>
        <div className="flex justify-between mt-2 text-xs">
          <span className="flex items-center gap-1.5 text-gray-600 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.primary }} />
            {t('payslip.net')} {netPct.toFixed(1)}%
          </span>
          <span className="flex items-center gap-1.5 text-gray-600 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-gray-300 dark:bg-slate-600" />
            {t('payslip.tax')} {taxPct.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Label / value rows: exact amounts with cents never get clipped on 390 px */}
      <dl className="rounded-xl bg-gray-50 dark:bg-slate-800/60 divide-y divide-gray-200/70 dark:divide-slate-700/60">
        {[
          { label: t('payslip.gross'), value: gross },
          { label: t('payslip.tax'), value: tax },
          { label: t('payslipCalc.hero.perHour'), value: perHour ?? '—', hint: perHour === null ? t('payslipCalc.hero.noHours') : null },
        ].map((m) => (
          <div key={m.label} className="px-4 py-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-xs text-gray-500 dark:text-slate-400">{m.label}</dt>
              <dd>
                <AnimatedNumber value={m.value} format={money(currencyCode, 2)} className="text-sm font-semibold text-gray-900 dark:text-white tabular-nums" />
              </dd>
            </div>
            {m.hint && <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-0.5">{m.hint}</p>}
          </div>
        ))}
      </dl>
    </Card>
  );
};

export default TakeHomeHero;
