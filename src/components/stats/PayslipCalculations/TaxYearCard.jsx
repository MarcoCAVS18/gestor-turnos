// src/components/stats/PayslipCalculations/TaxYearCard.jsx
// Current tax year at a glance: the informal refund / owing estimate as the
// headline, how much of the year the payslips cover, the annual projection,
// and the country disclaimer + link to the official service.
// Renders nothing when the country isn't supported (fiscalSummary null).

import { useTranslation } from 'react-i18next';
import { TrendingUp, ExternalLink } from 'lucide-react';
import Card from '../../ui/Card';
import AnimatedNumber from '../../ui/AnimatedNumber';
import { useThemeColors } from '../../../hooks/useThemeColors';

const FY_LINKS = {
  AU: 'https://www.ato.gov.au/individuals-and-families/your-tax-return/how-to-lodge-your-tax-return/lodge-your-tax-return-online-with-mytax',
  NZ: 'https://www.ird.govt.nz/myir',
  GB: 'https://www.gov.uk/personal-tax-account',
  IE: 'https://www.revenue.ie/en/online-services/index.aspx',
};

const TaxYearCard = ({ fiscalSummary, country, currencyCode = 'AUD', formatMoney }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  if (!fiscalSummary) return null;

  const { currentFY, summary } = fiscalSummary;
  const refund = summary?.informalRefund || 0;
  const owed = summary?.informalOwed || 0;
  const coveragePct = summary ? Math.min(100, summary.coverageRatio * 100) : 0;

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: colors.transparent10 }}>
          <TrendingUp size={15} style={{ color: colors.primary }} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">{t('payslip.fy.title')}</p>
          <p className="text-xs text-gray-500 dark:text-slate-400">{currentFY.label}</p>
        </div>
      </div>

      {!summary ? (
        <p className="text-xs text-gray-500 dark:text-slate-400 italic">{t('payslip.fy.missingFY')}</p>
      ) : (
        <>
          <div
            className="rounded-xl p-4"
            style={{ backgroundColor: refund > 0 ? colors.transparent10 : 'rgba(156,163,175,0.1)' }}
          >
            <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500 dark:text-slate-400">
              {refund > 0 ? t('payslip.fy.informalRefund') : owed > 0 ? t('payslip.fy.informalOwed') : t('payslip.fy.informalDiff')}
            </p>
            {refund > 0 || owed > 0 ? (
              <AnimatedNumber
                value={refund > 0 ? refund : owed}
                format={{ style: 'currency', currency: currencyCode, minimumFractionDigits: 2, maximumFractionDigits: 2 }}
                className="block text-2xl font-bold mt-1 tabular-nums"
                style={{ color: refund > 0 ? colors.primary : undefined }}
              />
            ) : (
              <p className="text-sm text-gray-600 dark:text-slate-300 mt-1">{t('payslip.noRefund')}</p>
            )}
            <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-1">{t('payslipCalc.tax.basedOn')}</p>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-slate-400 mb-1 gap-2">
              <span>{t('payslip.fy.coverage')}</span>
              <span className="text-right">
                {t('payslip.fy.coverageHint', {
                  days: summary.coveredDays,
                  total: summary.daysInFY,
                  percent: coveragePct.toFixed(1),
                })}
              </span>
            </div>
            <div className="w-full h-2 rounded-full overflow-hidden bg-gray-100 dark:bg-slate-800">
              <div className="h-full rounded-full" style={{ width: `${coveragePct}%`, backgroundColor: colors.primary }} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { label: t('payslip.fy.projectedGross'), value: summary.projectedAnnualGross },
              { label: t('payslip.fy.projectedTax'), value: summary.projectedAnnualTaxByBrackets },
            ].map((m) => (
              <div key={m.label} className="rounded-xl bg-gray-50 dark:bg-slate-800/60 px-3 py-2.5 min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-wide text-gray-500 dark:text-slate-500">{m.label}</p>
                <p className="text-sm font-semibold mt-0.5 text-gray-900 dark:text-white truncate tabular-nums">{formatMoney(m.value)}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {country && (
        <div className="space-y-1.5 pt-1">
          <p className="text-[11px] text-gray-500 dark:text-slate-500 italic leading-relaxed">
            {t(`payslip.fy.disclaimer${country}`)}
          </p>
          {FY_LINKS[country] && (
            <a
              href={FY_LINKS[country]}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
              style={{ color: colors.primaryText }}
            >
              {t(`payslip.fy.link${country}`)}
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      )}
    </Card>
  );
};

export default TaxYearCard;
