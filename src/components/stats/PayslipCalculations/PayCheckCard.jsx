// src/components/stats/PayslipCalculations/PayCheckCard.jsx
// F-10, the main card of Calculations: was the work on this payslip paid what
// the shifts say? A verdict first, then the payslip and the shifts side by
// side (hours, pay for the work, difference), then what else the payslip pays
// that isn't compared (leave, allowances), and the actions: day by day and
// the summary to claim.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, Info, CalendarDays, Download, ChevronRight } from 'lucide-react';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import PayCheckDays from './PayCheckDays';
import PayslipRatesOffer from '../PayslipRatesOffer';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useDateLocale } from '../../../hooks/useDateLocale';

const VERDICT = {
  match: { icon: CheckCircle2, tone: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
  under: { icon: AlertTriangle, tone: 'text-orange-700 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-900/20' },
  over: { icon: Info, tone: 'text-gray-700 dark:text-slate-200', bg: 'bg-gray-50 dark:bg-slate-800/60' },
  noShifts: { icon: Info, tone: 'text-gray-700 dark:text-slate-200', bg: 'bg-gray-50 dark:bg-slate-800/60' },
  noLines: { icon: Info, tone: 'text-gray-700 dark:text-slate-200', bg: 'bg-gray-50 dark:bg-slate-800/60' },
};

const hoursText = (h, locale) => `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(Number(h) || 0)} h`;

// why: { rateOffer?: { changes, workName, onApply, applying }, weekend?: { payslip, shifts } }
//   what explains a difference, shown under the table.
const PayCheckCard = ({ check, payslip, formatMoney, onDownload, downloadState, why = {} }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const locale = useDateLocale();
  const [daysOpen, setDaysOpen] = useState(false);
  if (!check) return null;

  const { status, paid, expected, difference, others, days } = check;
  // A payslip typed in by hand never had rows: say that instead of "upload again"
  const noLinesKey = payslip?.source === 'pdf' ? 'noLines' : 'manual';
  const verdictKey = status === 'noLines' ? noLinesKey : status;
  const verdict = VERDICT[status];
  const VerdictIcon = verdict.icon;
  const amount = difference !== null ? formatMoney(Math.abs(difference)) : null;
  const compared = status === 'match' || status === 'under' || status === 'over';

  const rows = [
    { label: t('payslipCalc.check.hours'), paid: hoursText(paid.hours, locale), expected: hoursText(expected.hours, locale) },
    {
      label: t('payslipCalc.check.payForWork'),
      paid: paid.amount !== null ? formatMoney(paid.amount) : '—',
      expected: formatMoney(expected.amount),
    },
  ];

  return (
    <Card className="p-5 space-y-4">
      <p className="text-sm font-semibold text-gray-900 dark:text-white">{t('payslipCalc.check.title')}</p>

      {/* Verdict */}
      <div className={`rounded-xl p-4 flex gap-3 ${verdict.bg}`} role="status">
        <VerdictIcon size={20} className={`shrink-0 mt-0.5 ${verdict.tone}`} />
        <div className="min-w-0">
          <p className={`text-base font-semibold ${verdict.tone}`}>
            {t(`payslipCalc.check.verdict.${verdictKey}.title`, { amount })}
          </p>
          <p className="text-sm text-gray-600 dark:text-slate-300 mt-0.5">
            {t(`payslipCalc.check.verdict.${verdictKey}.body`, { expected: formatMoney(expected.amount) })}
          </p>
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
      </div>

      {/* Payslip vs shifts */}
      {status !== 'noShifts' && (
        <table className="w-full text-sm">
          <caption className="sr-only">{t('payslipCalc.check.tableCaption')}</caption>
          <thead>
            <tr className="text-xs text-gray-500 dark:text-slate-400">
              <th scope="col" className="text-left font-medium pb-2"><span className="sr-only">{t('payslipCalc.check.concept')}</span></th>
              <th scope="col" className="text-right font-medium pb-2">{t('payslipCalc.check.payslip')}</th>
              <th scope="col" className="text-right font-medium pb-2 pl-3">{t('payslipCalc.check.shifts')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
            {rows.map((r) => (
              <tr key={r.label}>
                <th scope="row" className="text-left font-normal text-gray-600 dark:text-slate-300 py-2.5">{r.label}</th>
                <td className="text-right font-semibold text-gray-900 dark:text-white tabular-nums py-2.5">{r.paid}</td>
                <td className="text-right font-semibold text-gray-900 dark:text-white tabular-nums py-2.5 pl-3">{r.expected}</td>
              </tr>
            ))}
          </tbody>
          {compared && (
            <tfoot>
              <tr className="border-t-2 border-gray-200 dark:border-slate-700">
                <th scope="row" className="text-left font-semibold text-gray-900 dark:text-white pt-2.5">{t('payslipCalc.check.difference')}</th>
                <td colSpan={2} className={`text-right font-bold tabular-nums pt-2.5 ${status === 'under' ? 'text-orange-600 dark:text-orange-400' : 'text-gray-900 dark:text-white'}`}>
                  {status === 'match' ? t('payslipCalc.check.none') : `${difference < 0 ? '−' : '+'}${amount}`}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      )}

      {/* Why there's a difference: rates the job lacks, weekend work not logged */}
      {(status === 'under' || status === 'over') && (why.rateOffer || why.weekend) && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-gray-500 dark:text-slate-400">{t('payslipRates.whyTitle')}</p>
          {why.weekend && (
            <p className="text-sm text-gray-700 dark:text-slate-200">
              {t('payslipRates.weekendMissing', {
                payslip: hoursText(why.weekend.payslip, locale),
                shifts: hoursText(why.weekend.shifts, locale),
              })}
            </p>
          )}
          {why.rateOffer && (
            <PayslipRatesOffer
              changes={why.rateOffer.changes}
              formatMoney={formatMoney}
              title={t('payslipRates.offerTitle', { name: why.rateOffer.workName })}
              workName={why.rateOffer.workName}
              onApply={why.rateOffer.onApply}
              applying={why.rateOffer.applying}
            />
          )}
        </div>
      )}

      {/* On the payslip but not shift pay */}
      {(others.rows.length > 0 || others.unread > 0) && (
        <div className="rounded-xl border border-gray-200 dark:border-slate-700 p-3">
          <p className="text-xs font-medium text-gray-500 dark:text-slate-400">{t('payslipCalc.check.others.title')}</p>
          <ul className="mt-1.5 space-y-2">
            {others.rows.map((r, i) => (
              <li key={`${r.description}-${i}`} className="flex justify-between gap-3 text-sm">
                <span className="min-w-0">
                  <span className="block text-gray-700 dark:text-slate-200 truncate">{r.description}</span>
                  <span className="block text-xs text-gray-500 dark:text-slate-400">{t(`payslipCalc.check.others.kind.${r.kind}`)}</span>
                </span>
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
        </div>
      )}

      {/* Actions */}
      {days.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" icon={CalendarDays} iconPosition="left" onClick={() => setDaysOpen(true)}>
            {t('payslipCalc.check.dayByDay')}
          </Button>
          {(status === 'under' || status === 'over') && (
            <Button
              size="sm"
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

      {compared && <p className="text-xs text-gray-400 dark:text-slate-500">{t('payslipCalc.check.note')}</p>}

      <PayCheckDays isOpen={daysOpen} onClose={() => setDaysOpen(false)} days={days} formatMoney={formatMoney} />
    </Card>
  );
};

export default PayCheckCard;
