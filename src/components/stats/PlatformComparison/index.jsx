// src/components/stats/PlatformComparison/index.jsx
// Platforms ranked by the chosen metric. Each row: who, how much of the total
// (bar in the platform's own colour), and the other rates in one quiet line.

import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart3, Trophy } from 'lucide-react';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { formatCurrency, formatCurrencyPrecise } from '../../../utils/currency';
import Card from '../../ui/Card';
import WorkAvatar from '../../work/WorkAvatar';
import ProgressBar from '../../ui/ProgressBar';
import SegmentedControl from '../../ui/SegmentedControl';
import {
  calculateAveragePerOrder,
  calculateAveragePerHour,
  sortPlatforms,
} from '../../../utils/statsCalculations';

// Metric → how to show it and what the bar is relative to
const METRICS = {
  totalEarned: { tab: 'tabEarnings', format: formatCurrency, share: true },
  totalOrders: { tab: 'tabOrders', format: (v) => v, share: true },
  averagePerHour: { tab: 'tabPerHour', format: formatCurrencyPrecise, share: false },
  totalTips: { tab: 'tabTips', format: formatCurrency, share: true },
};

const PlatformComparison = ({ deliveryStats }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [sortBy, setSortBy] = useState('totalEarned');

  const platforms = useMemo(() => Object.values(deliveryStats?.shiftsByPlatform || {}).map((p) => ({
    ...p,
    averagePerOrder: calculateAveragePerOrder(p),
    averagePerHour: calculateAveragePerHour(p),
  })), [deliveryStats]);

  const sorted = useMemo(() => sortPlatforms(platforms, sortBy), [platforms, sortBy]);

  // Share metrics are a % of the total; per-hour is relative to the best one
  const base = useMemo(() => {
    const values = platforms.map((p) => p[sortBy] || 0);
    return METRICS[sortBy].share ? values.reduce((a, b) => a + b, 0) : Math.max(0, ...values);
  }, [platforms, sortBy]);

  if (platforms.length === 0) return null;

  const metric = METRICS[sortBy];
  const showRanking = platforms.length > 1;

  return (
    <Card className="flex flex-col gap-4">
      <h3 className="text-lg font-semibold flex items-center text-gray-800 dark:text-gray-100">
        <BarChart3 size={20} style={{ color: colors.primary }} className="mr-2" />
        {t('stats.platformComparison.title')}
      </h3>

      {showRanking && (
        <SegmentedControl
          size="sm"
          ariaLabel={t('stats.platformComparison.sortBy')}
          value={sortBy}
          onChange={setSortBy}
          options={Object.entries(METRICS).map(([value, m]) => ({ value, label: t(`stats.platformComparison.${m.tab}`) }))}
        />
      )}

      <ul className="divide-y divide-gray-100 dark:divide-slate-700/70">
        {sorted.map((p, i) => {
          const value = p[sortBy] || 0;
          const pct = base > 0 ? (value / base) * 100 : 0;
          const isTop = showRanking && i === 0 && value > 0;
          const details = [
            t('stats.platformComparison.shiftsCount', { count: p.shifts }),
            p.totalOrders > 0 && `${formatCurrencyPrecise(p.averagePerOrder)}${t('stats.platformComparison.perOrder')}`,
            p.totalHours > 0 && `${formatCurrencyPrecise(p.averagePerHour)}${t('stats.platformComparison.perHour')}`,
            p.totalTips > 0 && `${formatCurrency(p.totalTips)} ${t('stats.platformComparison.tips')}`,
          ].filter(Boolean);

          return (
            <li key={p.name} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                <WorkAvatar name={p.name} color={p.color} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-semibold text-gray-800 dark:text-gray-100 truncate flex items-center gap-1.5">
                      {p.name}
                      {isTop && <Trophy size={14} className="text-amber-600 dark:text-amber-400 flex-shrink-0" aria-label={t('stats.platformComparison.top')} />}
                    </p>
                    <p className="text-lg font-bold tabular-nums text-gray-900 dark:text-white whitespace-nowrap">
                      {metric.format(value)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className="flex-1"><ProgressBar value={pct} color={p.color || colors.primary} height="h-1.5" /></div>
                    {metric.share && showRanking && (
                      <span className="text-xs font-medium tabular-nums text-gray-500 dark:text-gray-400 w-10 text-right">{Math.round(pct)}%</span>
                    )}
                  </div>
                </div>
              </div>
              <p className="mt-1.5 pl-[60px] text-xs text-gray-500 dark:text-gray-400 tabular-nums">
                {details.join(' · ')}
              </p>
            </li>
          );
        })}
      </ul>
    </Card>
  );
};

export default PlatformComparison;
