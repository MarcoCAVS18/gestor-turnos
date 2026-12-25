// src/components/stats/PayslipCalculations/SuperCheckCard.jsx
// Australia: did the employer pay at least the super guarantee on this
// payslip? Big number, two bars (paid / minimum), one line on what it means.

import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { PiggyBank, ChevronRight } from 'lucide-react';
import Card from '../../ui/Card';
import ProgressBar from '../../ui/ProgressBar';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { getSuperCheck } from '../../../services/payslipSuper';

const TONE = {
  ok: 'text-emerald-700 dark:text-emerald-400',
  low: 'text-orange-600 dark:text-orange-400',
  missing: 'text-gray-900 dark:text-white',
};
const GREY_BAR = '#9CA3AF';

const Row = ({ label, value, percent, color }) => (
  <div>
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-sm text-gray-600 dark:text-slate-300">{label}</span>
      <span className="text-base font-bold tabular-nums text-gray-900 dark:text-white">{value}</span>
    </div>
    <div className="mt-1.5">
      <ProgressBar value={percent} color={color} height="h-2" />
    </div>
  </div>
);

const SuperCheckCard = ({ payslip, formatMoney }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const check = getSuperCheck(payslip);
  if (!check) return null;

  const { status, paid, expected, rate, base, fromRows, difference } = check;
  const percentRate = `${Math.round(rate * 1000) / 10} %`;
  const top = Math.max(paid || 0, expected, 0.01);
  const k = (key, opts) => t(`payslipCalc.super.${key}`, opts);

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
        <PiggyBank size={18} style={{ color: colors.primary }} aria-hidden="true" />
        {k('title')}
      </div>

      <div>
        <p className={`text-3xl font-bold tabular-nums ${TONE[status]}`}>
          {paid !== null ? formatMoney(paid) : '—'}
        </p>
        <p className="text-sm text-gray-500 dark:text-slate-400">
          {k(`verdict.${status}`, { diff: formatMoney(difference) })}
        </p>
      </div>

      {paid !== null && (
        <div className="space-y-3">
          <Row label={k('paid')} value={formatMoney(paid)} percent={(paid / top) * 100} color={status === 'low' ? '#EA580C' : colors.primary} />
          <Row label={k('minimum', { rate: percentRate })} value={formatMoney(expected)} percent={(expected / top) * 100} color={GREY_BAR} />
        </div>
      )}

      <p className="text-xs text-gray-500 dark:text-slate-400">
        {k(fromRows ? 'basisRows' : 'basisGross', { rate: percentRate, base: formatMoney(base) })}
        {' '}
        {k(status === 'missing' ? 'missingHint' : 'note')}
      </p>

      {status === 'missing' && (
        <Link
          to="/statistics/payslips"
          className="inline-flex items-center gap-1 text-sm font-medium hover:underline"
          style={{ color: colors.primaryText }}
        >
          {k('add')}
          <ChevronRight size={15} aria-hidden="true" />
        </Link>
      )}
    </Card>
  );
};

export default SuperCheckCard;
