// src/components/stats/PayslipCalculations/TakeHomeCard.jsx
// What the selected payslip paid: take-home as the headline, the gross split
// into take-home and tax, and gross, tax and take-home per hour.

import { useTranslation } from 'react-i18next';
import Card from '../../ui/Card';
import AnimatedNumber from '../../ui/AnimatedNumber';
import { useThemeColors } from '../../../hooks/useThemeColors';

const money = (currency, decimals) => ({
  style: 'currency',
  currency,
  minimumFractionDigits: decimals,
  maximumFractionDigits: decimals,
});

const TakeHomeCard = ({ data, currencyCode = 'AUD' }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  const gross = Number(data?.gross) || 0;
  const tax = Number(data?.tax) || 0;
  const net = Number(data?.net) || 0;
  const hours = Number(data?.hours) || 0;
  const netPct = gross > 0 ? Math.max(0, Math.min(100, (net / gross) * 100)) : 0;
  const taxPct = gross > 0 ? (tax / gross) * 100 : 0;
  const perHour = hours > 0 ? net / hours : null;

  return (
    <Card className="p-5 space-y-5">
      <p className="text-sm font-semibold text-gray-900 dark:text-white">{t('payslipCalc.hero.title')}</p>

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
          // dt/dd sit directly in the row (a dl allows only one wrapper level)
          <div key={m.label} className="px-4 py-2.5 flex flex-wrap items-baseline justify-between gap-x-3">
            <dt className="text-xs text-gray-500 dark:text-slate-400">{m.label}</dt>
            <dd>
              <AnimatedNumber value={m.value} format={money(currencyCode, 2)} className="text-sm font-semibold text-gray-900 dark:text-white tabular-nums" />
            </dd>
            {m.hint && <dd className="basis-full text-[11px] text-gray-500 dark:text-slate-500 mt-0.5">{m.hint}</dd>}
          </div>
        ))}
      </dl>
    </Card>
  );
};

export default TakeHomeCard;
