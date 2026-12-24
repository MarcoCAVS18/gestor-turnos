// src/components/stats/PayslipCalculations/PeriodPicker.jsx
// The one way to choose which payslip Calculations shows: the stats pages'
// navigator (arrows for the previous / next pay period) with a native list
// over the title for jumping to any of them. Payslips come newest first, so
// "previous" moves down the list.

import { useTranslation } from 'react-i18next';
import PeriodNavigator from '../PeriodNavigator';
import { useDateLocale } from '../../../hooks/useDateLocale';
import { formatPeriodShort } from '../PayslipCard/helpers';
import { workNameFromEmployer } from '../../../utils/payslipMatch';

const PeriodPicker = ({ payslips, selectedId, onSelect, className }) => {
  const { t } = useTranslation();
  const locale = useDateLocale();
  const index = payslips.findIndex((p) => p.id === selectedId);
  const selected = payslips[index];
  if (!selected) return null;

  const label = (p) => formatPeriodShort(p.periodStart, p.periodEnd, locale, { withYear: true });
  // Old payslips may have saved "Employee Name: … Employer: X": show just X
  const employer = (p) => workNameFromEmployer(p.employer);
  const many = payslips.length > 1;

  return (
    <PeriodNavigator
      title={label(selected)}
      subtitle={[employer(selected), many && t('payslipCalc.picker.position', { n: index + 1, count: payslips.length })].filter(Boolean).join(' · ')}
      onPrevious={() => onSelect(payslips[index + 1].id)}
      onNext={() => onSelect(payslips[index - 1].id)}
      previousDisabled={index >= payslips.length - 1}
      nextDisabled={index <= 0}
      previousLabel={t('payslipCalc.picker.previous')}
      nextLabel={t('payslipCalc.picker.next')}
      jumpHint={many}
      className={className}
    >
      {many && (
        <label className="absolute inset-0">
          <span className="sr-only">{t('payslipCalc.picker.label')}</span>
          <select
            value={selectedId}
            onChange={(e) => onSelect(e.target.value)}
            className="w-full h-full opacity-0 cursor-pointer"
          >
            {payslips.map((p) => (
              <option key={p.id} value={p.id}>
                {label(p)}{employer(p) ? ` · ${employer(p)}` : ''}
              </option>
            ))}
          </select>
        </label>
      )}
    </PeriodNavigator>
  );
};

export default PeriodPicker;
