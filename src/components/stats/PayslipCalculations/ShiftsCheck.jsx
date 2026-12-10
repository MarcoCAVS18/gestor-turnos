// src/components/stats/PayslipCalculations/ShiftsCheck.jsx
// The selected payslip against the shifts logged for its period: hours on the
// payslip vs hours logged (two bars on the same scale) plus the coverage
// status, day-by-day modal and link to Documents from PayslipShiftCoverage.
// Read-only: completing missing shifts happens in Documents.

import { useTranslation } from 'react-i18next';
import Card from '../../ui/Card';
import PayslipShiftCoverage from '../PayslipCard/PayslipShiftCoverage';
import { useThemeColors } from '../../../hooks/useThemeColors';

const HoursBar = ({ label, hours, max, color }) => (
  <div>
    <div className="flex justify-between text-xs mb-1">
      <span className="text-gray-500 dark:text-slate-400">{label}</span>
      <span className="font-semibold text-gray-900 dark:text-white tabular-nums">{hours} h</span>
    </div>
    <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${max > 0 ? Math.min(100, (hours / max) * 100) : 0}%`, backgroundColor: color }}
      />
    </div>
  </div>
);

const ShiftsCheck = ({ coverage }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  if (!coverage) return null;

  const payslipHours = Number(coverage.payslipHours) || 0;
  const loggedHours = Number(coverage.loggedHours) || 0;
  const max = Math.max(payslipHours, loggedHours);
  const mismatch = Math.abs(Number(coverage.hoursDelta) || 0) > 0.5;

  return (
    <Card className="p-5 space-y-4">
      <PayslipShiftCoverage coverage={coverage} bare />
      {max > 0 && (
        <div className="space-y-3 pt-4 border-t border-gray-100 dark:border-slate-800">
          <HoursBar label={t('payslip.coverage.payslipHours')} hours={payslipHours} max={max} color={colors.primary} />
          <HoursBar
            label={t('payslip.coverage.loggedHours')}
            hours={loggedHours}
            max={max}
            color={mismatch ? '#F59E0B' : colors.primary}
          />
        </div>
      )}
    </Card>
  );
};

export default ShiftsCheck;
