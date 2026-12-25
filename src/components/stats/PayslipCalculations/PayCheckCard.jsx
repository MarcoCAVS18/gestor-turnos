// src/components/stats/PayslipCalculations/PayCheckCard.jsx
// F-10, the main card of Calculations: was the work on this payslip paid what
// the shifts say? Kept to what a user needs at a glance:
//   1. the verdict, big ("You were paid $747.02 more")
//   2. two bars: what the payslip paid and what the shifts add up to
//   3. one line on why, with the fix ("Update rates" or "Match the payslip"
//      opens a Modal)
//   4. day by day and the summary to claim
// What the payslip pays besides the work (leave, allowances) folds into one
// line that opens.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { CalendarDays, Download, ChevronRight, ChevronDown } from 'lucide-react';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import ProgressBar from '../../ui/ProgressBar';
import PayCheckDays from './PayCheckDays';
import PayslipRatesAction from '../PayslipRatesAction';
import PayslipWeekendFix from '../PayslipWeekendFix';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useDateLocale } from '../../../hooks/useDateLocale';

const TONE = {
  match: 'text-emerald-700 dark:text-emerald-400',
  under: 'text-orange-700 dark:text-orange-400',
};
const NEUTRAL = 'text-gray-900 dark:text-white';
const GREY_BAR = '#9CA3AF';

const hoursText = (h, locale) => `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(Number(h) || 0)} h`;

// One bar: label and amount on top, hours under it. Width relative to the
// larger of the two, so the gap between the bars is the difference.
const Bar = ({ label, value, detail, percent, color }) => (
  <div>
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-sm text-gray-600 dark:text-slate-300">{label}</span>
      <span className="text-lg font-bold tabular-nums text-gray-900 dark:text-white">{value}</span>
    </div>
    <div className="mt-1.5">
      <ProgressBar value={percent} color={color} height="h-2.5" />
    </div>
    {detail && <p className="mt-1 text-xs text-gray-500 dark:text-slate-400 tabular-nums">{detail}</p>}
  </div>
);

// why: usePayslipRateOffer() → { rateOffer?, weekend? }
const PayCheckCard = ({ check, payslip, formatMoney, onDownload, downloadState, why = {} }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const locale = useDateLocale();
  const [daysOpen, setDaysOpen] = useState(false);
  const [othersOpen, setOthersOpen] = useState(false);
  if (!check) return null;

  const { status, paid, expected, difference, others, days } = check;
  // A payslip typed in by hand never had rows: say that instead of "upload again"
  const verdictKey = status === 'noLines' ? (payslip?.source === 'pdf' ? 'noLines' : 'manual') : status;
  const amount = difference !== null ? formatMoney(Math.abs(difference)) : null;
  const differs = status === 'under' || status === 'over';

  // Money when both sides have it, else hours (a payslip without rows)
  const byMoney = paid.amount !== null;
  const paidValue = byMoney ? paid.amount : paid.hours;
  const expectedValue = byMoney ? expected.amount : expected.hours;
  const max = Math.max(paidValue, expectedValue, 0.01);
  const fmt = (v) => (byMoney ? formatMoney(v) : hoursText(v, locale));

  const othersTotal = others.rows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0) + (others.unread || 0);

  return (
    <Card className="p-5 space-y-5">
      {/* Verdict */}
      <div role="status">
        <p className="text-xs font-medium text-gray-500 dark:text-slate-400">{t('payslipCalc.check.title')}</p>
        <p className={`mt-1 text-2xl font-bold leading-tight ${TONE[status] || NEUTRAL}`}>
          {t(`payslipCalc.check.verdict.${verdictKey}.title`, { amount })}
        </p>
        {!differs && (
          <p className="text-sm text-gray-600 dark:text-slate-300 mt-1">
            {t(`payslipCalc.check.verdict.${verdictKey}.body`, { expected: formatMoney(expected.amount) })}
          </p>
        )}
        {status === 'noShifts' && (
          <Link
            to="/statistics/payslips"
            className="inline-flex items-center gap-1 mt-2 text-sm font-medium hover:underline"
            style={{ color: colors.primaryText }}
          >
            {t('payslipCalc.check.addShifts')}
            <ChevronRight size={15} />
          </Link>
        )}
      </div>

      {/* Payslip vs shifts, as bars */}
      {status !== 'noShifts' && (
        <div className="space-y-4">
          <Bar
            label={t('payslipCalc.check.paidLabel')}
            value={fmt(paidValue)}
            detail={byMoney ? hoursText(paid.hours, locale) : null}
            percent={(paidValue / max) * 100}
            color={colors.primary}
          />
          <Bar
            label={t('payslipCalc.check.shiftsLabel')}
            value={fmt(expectedValue)}
            detail={byMoney ? hoursText(expected.hours, locale) : null}
            percent={(expectedValue / max) * 100}
            color={GREY_BAR}
          />
        </div>
      )}

      {/* Why, in one or two lines, with the fix. Divs, not p: the fixes
          render their Modal in place */}
      {differs && (why.rateOffer || why.weekend) && (
        <div className="space-y-1 text-sm text-gray-700 dark:text-slate-200">
          {why.rateOffer && (
            <div>
              {t('payslipRates.missingRates', { name: why.rateOffer.workName })}
              {' · '}
              <PayslipRatesAction offer={why.rateOffer} formatMoney={formatMoney} />
            </div>
          )}
          {why.weekend && (
            <div>
              {t('payslipRates.weekendMissing', {
                payslip: hoursText(why.weekend.payslip, locale),
                shifts: hoursText(why.weekend.shifts, locale),
              })}
              {why.weekend.fix && (
                <>
                  {' · '}
                  <PayslipWeekendFix fix={why.weekend.fix} />
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* On the payslip but not shift pay: one line that opens */}
      {othersTotal > 0 && (
        <div className="border-t border-gray-100 dark:border-slate-800 pt-3">
          <button
            type="button"
            onClick={() => setOthersOpen((v) => !v)}
            aria-expanded={othersOpen}
            className="w-full flex items-center justify-between gap-3 text-sm text-gray-600 dark:text-slate-300"
          >
            <span>{t('payslipCalc.check.others.summary', { amount: formatMoney(othersTotal) })}</span>
            <ChevronDown size={16} className={`shrink-0 transition-transform ${othersOpen ? 'rotate-180' : ''}`} />
          </button>
          {othersOpen && (
            <ul className="mt-2 space-y-1.5">
              {others.rows.map((r, i) => (
                <li key={`${r.description}-${i}`} className="flex justify-between gap-3 text-sm">
                  <span className="min-w-0 text-gray-700 dark:text-slate-200 truncate">{r.description}</span>
                  <span className="tabular-nums text-gray-900 dark:text-white shrink-0">{formatMoney(r.amount)}</span>
                </li>
              ))}
              {others.unread > 0 && (
                <li className="flex justify-between gap-3 text-sm">
                  <span className="text-gray-600 dark:text-slate-300">{t('payslipCalc.check.others.unread')}</span>
                  <span className="tabular-nums text-gray-900 dark:text-white shrink-0">{formatMoney(others.unread)}</span>
                </li>
              )}
            </ul>
          )}
        </div>
      )}

      {/* Actions */}
      {days.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" themeColor={colors.primary} icon={CalendarDays} iconPosition="left" onClick={() => setDaysOpen(true)}>
            {t('payslipCalc.check.dayByDay')}
          </Button>
          {differs && (
            <Button
              size="sm"
              themeColor={colors.primary}
              icon={Download}
              iconPosition="left"
              onClick={onDownload}
              loading={downloadState === 'working'}
              loadingText={t('payslipCalc.check.downloading')}
            >
              {t('payslipCalc.check.download')}
            </Button>
          )}
        </div>
      )}
      {downloadState === 'error' && (
        <p className="text-xs text-orange-600 dark:text-orange-400" role="alert">{t('payslipCalc.check.downloadError')}</p>
      )}

      <PayCheckDays isOpen={daysOpen} onClose={() => setDaysOpen(false)} days={days} formatMoney={formatMoney} />
    </Card>
  );
};

export default PayCheckCard;
