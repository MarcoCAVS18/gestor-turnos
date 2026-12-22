// src/components/stats/DeliverySummary/index.jsx
// Delivery KPIs for the selected period: what you kept (net) up front, then
// the rates that tell you whether delivering is worth it (per hour / order),
// then the volume behind them.

import { useTranslation } from 'react-i18next';
import { Package, Receipt } from 'lucide-react';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { formatCurrency, formatHours } from '../../../utils/statsCalculations';
import { formatCurrencyPrecise } from '../../../utils/currency';
import Card from '../../ui/Card';
import StatTile from '../../ui/StatTile';

const DeliverySummary = ({ deliveryStats, rangeLabel }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  if (!deliveryStats) return null;

  const {
    totalEarned = 0, netEarnings = 0, totalExpenses = 0, totalTips = 0,
    totalOrders = 0, totalHours = 0, shiftsCompleted = 0, mileageDeduction = 0,
  } = deliveryStats;

  const perHour = totalHours > 0 ? netEarnings / totalHours : null;
  const perOrder = totalOrders > 0 ? netEarnings / totalOrders : null;

  const breakdown = [
    { key: 'gross', label: t('stats.deliverySummary.gross'), value: formatCurrency(totalEarned) },
    totalTips > 0 && { key: 'tips', label: t('stats.deliverySummary.inTips'), value: formatCurrency(totalTips) },
    totalExpenses > 0 && { key: 'fuel', label: t('stats.deliverySummary.fuel'), value: `−${formatCurrency(totalExpenses)}` },
  ].filter(Boolean);

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h3 className="text-lg font-semibold flex items-center text-gray-800 dark:text-gray-100">
          <Package size={20} style={{ color: colors.primary }} className="mr-2" />
          {t('stats.deliverySummary.title')}
        </h3>
        {rangeLabel && <span className="whitespace-nowrap text-xs text-gray-500 dark:text-gray-400 tabular-nums">{rangeLabel}</span>}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-end gap-4">
        <div className="lg:w-1/3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {t('stats.deliverySummary.netEarnings')}
          </p>
          <p className="text-4xl font-bold tabular-nums" style={{ color: colors.primary }}>
            {formatCurrency(netEarnings)}
          </p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 tabular-nums">
            {breakdown.map((b, i) => (
              <span key={b.key}>
                {i > 0 && ' · '}
                {b.label} <span className="font-medium text-gray-700 dark:text-gray-200">{b.value}</span>
              </span>
            ))}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 lg:flex-1">
          <StatTile size="sm" label={t('stats.deliverySummary.perHour')}>
            {perHour !== null ? formatCurrencyPrecise(perHour) : '—'}
          </StatTile>
          <StatTile size="sm" label={t('stats.deliverySummary.perOrder')}>
            {perOrder !== null ? formatCurrencyPrecise(perOrder) : '—'}
          </StatTile>
          <StatTile size="sm" label={t('stats.deliverySummary.totalHours')} hint={t('stats.deliverySummary.shiftsCount', { count: shiftsCompleted })}>
            {formatHours(totalHours)}
          </StatTile>
          <StatTile size="sm" label={t('stats.deliverySummary.totalOrders')}>
            {totalOrders}
          </StatTile>
        </div>
      </div>

      {mileageDeduction > 0 && (
        <div className="flex items-start gap-3 rounded-xl px-3 py-2.5 border border-dashed border-emerald-300/70 dark:border-emerald-700/60">
          <Receipt size={16} className="mt-0.5 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="text-gray-700 dark:text-gray-200">{t('stats.deliverySummary.mileageDeduction')}</span>
              <span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">{formatCurrency(mileageDeduction)}</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{t('stats.deliverySummary.mileageDeductionDisclaimer')}</p>
          </div>
        </div>
      )}
    </Card>
  );
};

export default DeliverySummary;
