// src/components/stats/PayslipCalculations/PayCheckDays.jsx
// Day by day of a pay check: each date with its shifts (times), hours and the
// pay Orary works out for them, so the user can see which day doesn't add up.

import { useTranslation } from 'react-i18next';
import Modal from '../../ui/Modal';
import { useDateLocale } from '../../../hooks/useDateLocale';
import { formatDayShort } from '../PayslipCard/helpers';

const PayCheckDays = ({ isOpen, onClose, days, formatMoney }) => {
  const { t } = useTranslation();
  const locale = useDateLocale();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('payslipCalc.check.dayByDay')} size="md">
      <ul className="divide-y divide-gray-100 dark:divide-slate-800">
        {days.map((day) => (
          <li key={day.date} className="flex items-center justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">{formatDayShort(day.date, locale)}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
                {day.shifts.map((s) => `${s.startTime || '—'}–${s.endTime || '—'}`).join(' · ')}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-sm font-semibold text-gray-900 dark:text-white tabular-nums">{formatMoney(day.amount)}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400 tabular-nums">{new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(day.hours)} h</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-xs text-gray-400 dark:text-slate-500 mt-3">{t('payslipCalc.check.daysNote')}</p>
    </Modal>
  );
};

export default PayCheckDays;
