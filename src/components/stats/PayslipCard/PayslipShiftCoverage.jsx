// src/components/stats/PayslipCard/PayslipShiftCoverage.jsx
// Panel de cobertura: horas del recibo y de los turnos en números grandes, la
// diferencia de pago (F-10) y los días con turno, con link al detalle.
// El desglose día por día vive en un Modal (no inline) a propósito — un
// acordeón inline dentro de un grid de cards (PayslipSummaryCard) o de un
// layout de 2 columnas (PayslipCard) cambia de alto al expandirse y eso
// estira/rompe visualmente todo lo que comparte fila con él. El Modal es un
// overlay: nunca afecta el alto de la card ni del grid que la contiene.
//   - onAddMissing presente (Documentos) → botón para completar los días
//     faltantes reusando PayslipShiftGenerator en modo "solo huecos".

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { CheckCircle2, Plus } from 'lucide-react';
import Button from '../../ui/Button';
import Modal from '../../ui/Modal';
import PayslipRatesAction from '../PayslipRatesAction';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { formatDayShort } from './helpers';
import { useDateLocale } from '../../../hooks/useDateLocale';

// Two big numbers (hours on the payslip, hours in the shifts), the money
// difference when there is one, and how many days of the period have a shift.
// The colour says what's wrong; no badges or icons.
const Figure = ({ value, label, tone = 'text-gray-900 dark:text-white' }) => (
  <div className="min-w-0">
    <p className={`text-2xl font-bold tabular-nums leading-tight ${tone}`}>{value}</p>
    <p className="text-xs text-gray-500 dark:text-slate-400">{label}</p>
  </div>
);

const WARN = 'text-orange-600 dark:text-orange-400';

// payCheck (F-10, optional): the money difference against the shifts, with a
// link to Calculations. rateOffer (usePayslipRateOffer): the payslip's rates the
// job lacks. The card only swaps "see Calculations" for "Update rates" (same
// line, the card keeps its height next to its neighbours); the rates and the
// apply button open in a Modal.
const PayslipShiftCoverage = ({ coverage, payCheck, rateOffer, formatMoney, onAddMissing, className = '', bare = false }) => {
  const { t } = useTranslation();
  const locale = useDateLocale();
  const colors = useThemeColors();
  const [detailOpen, setDetailOpen] = useState(false);

  if (!coverage) return null;

  const { status, totalDays, daysWithShifts, loggedHours, payslipHours, hoursDelta, days } = coverage;
  const hoursMismatch = Math.abs(hoursDelta) > 0.5;
  const hours = (h) => `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(Number(h) || 0)} h`;
  const payDiff = formatMoney && (payCheck?.status === 'under' || payCheck?.status === 'over');
  const payMatch = formatMoney && payCheck?.status === 'match';

  return (
    <>
      <div className={bare ? className : `rounded-xl border border-gray-200 dark:border-slate-700 p-4 ${className}`}>
        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{t('payslip.coverage.title')}</p>

        {/* Left: the hours, one under the other. Right: the difference, big,
            as tall as both rows, with what to do about it. */}
        <div className="grid grid-cols-2 gap-4 mt-3">
          <div className="space-y-3 min-w-0">
            <Figure value={hours(payslipHours)} label={t('payslip.coverage.onPayslip')} />
            <Figure
              value={status === 'empty' ? '—' : hours(loggedHours)}
              label={t('payslip.coverage.inShifts')}
              tone={hoursMismatch && status !== 'empty' ? WARN : undefined}
            />
          </div>

          <div className="min-w-0 flex flex-col justify-center border-l border-gray-100 dark:border-slate-800 pl-4">
            {payDiff && (
              <>
                <p className={`text-3xl sm:text-4xl font-bold tabular-nums leading-tight ${payCheck.status === 'under' ? WARN : 'text-gray-900 dark:text-white'}`}>
                  {payCheck.difference < 0 ? '−' : '+'}{formatMoney(Math.abs(payCheck.difference))}
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{t(`payslip.coverage.pay.${payCheck.status}`)}</p>
                <div className="mt-2 text-sm">
                  {rateOffer ? (
                    <PayslipRatesAction offer={rateOffer} formatMoney={formatMoney} />
                  ) : (
                    <Link
                      to="/statistics/payslips/calculations"
                      className="font-medium hover:underline"
                      style={{ color: colors.primaryText }}
                    >
                      {t('payslip.coverage.seeCalculations')}
                    </Link>
                  )}
                </div>
              </>
            )}
            {payMatch && (
              <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{t('payslip.coverage.pay.match')}</p>
            )}
            {!payDiff && !payMatch && hoursMismatch && status !== 'empty' && (
              <>
                <p className={`text-3xl sm:text-4xl font-bold tabular-nums leading-tight ${hoursDelta > 0 ? WARN : 'text-gray-900 dark:text-white'}`}>
                  {hoursDelta > 0 ? '−' : '+'}{hours(Math.abs(hoursDelta))}
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{t('payslip.coverage.inShifts')}</p>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 mt-3 pt-3 border-t border-gray-100 dark:border-slate-800">
          <p className="text-xs text-gray-500 dark:text-slate-400">
            {status === 'empty'
              ? t('payslip.coverage.empty')
              : t('payslip.coverage.daysWithShift', { n: daysWithShifts, count: totalDays })}
          </p>
          {status !== 'empty' && (
            <button
              type="button"
              onClick={() => setDetailOpen(true)}
              className="shrink-0 text-xs font-medium hover:underline"
              style={{ color: colors.primaryText }}
            >
              {t('payslip.coverage.dayByDay')}
            </button>
          )}
        </div>

        {/* Days without a shift are often days off: offer to fill them only
            when the payslip has more hours than the shifts. */}
        {status === 'partial' && onAddMissing && hoursDelta > 0.5 && (
          <Button onClick={onAddMissing} themeColor={colors.primary} size="sm" className="w-full mt-3">
            {t('payslip.coverage.addMissing', { hours: hours(hoursDelta) })}
          </Button>
        )}
      </div>

      <Modal
        isOpen={detailOpen}
        onClose={() => setDetailOpen(false)}
        title={t('payslip.coverage.dayByDay')}
        size="md"
      >
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-gray-50 dark:bg-slate-700/50 px-3 py-2">
              <p className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500">
                {t('payslip.coverage.loggedHours')}
              </p>
              <p className="text-sm font-bold mt-0.5 text-gray-900 dark:text-white">{loggedHours} h</p>
            </div>
            <div className="rounded-lg bg-gray-50 dark:bg-slate-700/50 px-3 py-2">
              <p className="text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500">
                {t('payslip.coverage.payslipHours')}
              </p>
              <p className="text-sm font-bold mt-0.5 text-gray-900 dark:text-white">{payslipHours} h</p>
            </div>
          </div>

          <div className="space-y-1 max-h-[50vh] overflow-y-auto pr-1">
            {days.map((day) => (
              <div
                key={day.date}
                className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs bg-gray-50 dark:bg-slate-800/50"
              >
                <span className="text-gray-600 dark:text-gray-300 font-medium capitalize">
                  {formatDayShort(day.date, locale)}
                </span>
                {day.hasShift ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                    <CheckCircle2 size={13} />
                    {day.shifts.map((s) => `${s.startTime}–${s.endTime}`).join(', ')}
                  </span>
                ) : (
                  <Link
                    to={`/calendar?date=${day.date}`}
                    className="inline-flex items-center gap-1 text-gray-400 dark:text-slate-500 border border-dashed border-gray-300 dark:border-slate-600 rounded px-1.5 py-0.5 hover:border-gray-400 dark:hover:border-slate-500 hover:text-gray-600 dark:hover:text-slate-300 transition-colors"
                  >
                    <Plus size={12} />
                    {t('payslip.coverage.noShiftThisDay')}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </>
  );
};

export default PayslipShiftCoverage;
