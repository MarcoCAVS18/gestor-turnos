// src/components/stats/PayslipWeekendFix.jsx
// "Match the payslip": an inline link next to "the payslip pays X h of
// weekend", opening the plan (planWeekendFix) in a Modal: the new Saturday /
// Sunday shifts and the weekday shifts that get shorter. Nothing is saved
// until the user confirms. Inline like PayslipRatesAction, so the card keeps
// its height.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarPlus, Scissors } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { useThemeColors } from '../../hooks/useThemeColors';
import { useDateLocale } from '../../hooks/useDateLocale';
import { formatDayShort } from './PayslipCard/helpers';

const hoursOf = (minutes, locale) => `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(minutes / 60)} h`;

const Row = ({ date, locale, children, detail }) => (
  <li className="flex items-baseline justify-between gap-3 py-2">
    <span className="text-sm font-medium text-gray-900 dark:text-white capitalize shrink-0">{formatDayShort(date, locale)}</span>
    <span className="min-w-0 text-right">
      <span className="text-sm tabular-nums text-gray-700 dark:text-slate-200">{children}</span>
      <span className="block text-xs tabular-nums text-gray-500 dark:text-slate-400">{detail}</span>
    </span>
  </li>
);

// fix: usePayslipRateOffer().weekend.fix
const PayslipWeekendFix = ({ fix, className = '' }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const locale = useDateLocale();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!fix) return null;
  const { plan, applying, onApply } = fix;

  const apply = async () => {
    setFailed(false);
    try {
      await onApply();
      setOpen(false);
    } catch {
      setFailed(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`font-medium hover:underline ${className}`}
        style={{ color: colors.primaryText }}
      >
        {t('payslipRates.weekendFix.action')}
      </button>
      <Modal isOpen={open} onClose={() => !applying && setOpen(false)} title={t('payslipRates.weekendFix.title')} size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-slate-300">
            {t('payslipRates.weekendFix.intro', { hours: hoursOf(plan.weekendMinutes, locale) })}
          </p>

          <section>
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-slate-200">
              <CalendarPlus size={14} />
              {t('payslipRates.weekendFix.added')}
            </h3>
            <ul className="divide-y divide-gray-100 dark:divide-slate-800">
              {plan.add.map((a) => (
                <Row key={a.date} date={a.date} locale={locale} detail={hoursOf(a.minutes, locale)}>
                  {a.startTime}–{a.endTime}
                </Row>
              ))}
            </ul>
          </section>

          {plan.shorten.length > 0 && (
            <section>
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-slate-200">
                <Scissors size={14} />
                {t('payslipRates.weekendFix.shortened')}
              </h3>
              <ul className="divide-y divide-gray-100 dark:divide-slate-800">
                {plan.shorten.map((s) => (
                  <Row key={s.shift.id} date={s.date} locale={locale} detail={`−${hoursOf(s.minutes, locale)}`}>
                    {s.shift.startTime}–<s className="text-gray-500 dark:text-slate-400">{s.shift.endTime}</s> {s.endTime}
                  </Row>
                ))}
              </ul>
            </section>
          )}

          <p className="text-xs text-gray-500 dark:text-slate-400">{t('payslipRates.weekendFix.note')}</p>
          {failed && (
            <p className="text-xs text-red-600 dark:text-red-400" role="alert">{t('payslipRates.weekendFix.error')}</p>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="cancel" size="sm" onClick={() => setOpen(false)} disabled={applying}>
              {t('common.cancel')}
            </Button>
            <Button size="sm" themeColor={colors.primary} onClick={apply} loading={applying} loadingText={t('payslipRates.weekendFix.applying')}>
              {t('payslipRates.weekendFix.confirm')}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default PayslipWeekendFix;
