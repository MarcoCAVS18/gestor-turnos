// src/components/stats/FuelEfficiency/index.jsx

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Fuel, AlertTriangle } from 'lucide-react';
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { formatCurrency, formatCurrencyPrecise, getCurrencySymbol } from '../../../utils/currency';
import { getShiftFuelExpense } from '../../../utils/deliveryUtils';
import { getShiftGrossEarnings } from '../../../utils/shiftUtils';
import Card from '../../ui/Card';
import Flex from '../../ui/Flex';
import StatTile from '../../ui/StatTile';
import { useThemeColors } from '../../../hooks/useThemeColors';

// Color coding by fuel / earnings ratio
const getDotColor = (expenses, earnings) => {
  if (!expenses || !earnings) return '#9ca3af';
  const ratio = expenses / earnings;
  if (ratio < 0.10) return '#22c55e'; // green — excellent
  if (ratio < 0.20) return '#3b82f6'; // blue  — good
  if (ratio < 0.30) return '#f59e0b'; // amber — warning
  return '#ef4444';                   // red   — high
};

const CustomTooltip = ({ active, payload }) => {
  const { t } = useTranslation();
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  if (!d) return null;

  const ratio = d.earnings > 0 ? (d.expenses / d.earnings * 100).toFixed(1) : null;
  const ratioNum = parseFloat(ratio);
  const ratioColor = !ratio ? 'text-gray-400'
    : ratioNum < 10 ? 'text-green-700 dark:text-green-400'
    : ratioNum < 20 ? 'text-blue-500'
    : ratioNum < 30 ? 'text-amber-700 dark:text-amber-400'
    : 'text-red-600 dark:text-red-400';

  return (
    <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg text-xs min-w-[130px]">
      {d.date && <p className="font-semibold text-gray-700 dark:text-gray-200 mb-1">{d.date}</p>}
      {d.platform && <p className="text-gray-400 dark:text-gray-500 mb-2">{d.platform}</p>}
      <div className="space-y-1">
        <div className="flex justify-between gap-4">
          <span className="text-gray-500 dark:text-gray-400">{t('stats.fuelEfficiency.earnings')}</span>
          <span className="font-medium text-green-600">{formatCurrency(d.earnings)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-gray-500 dark:text-gray-400">{t('stats.fuelEfficiency.fuel')}</span>
          <span className="font-medium text-red-600 dark:text-red-400">{formatCurrency(d.expenses)}</span>
        </div>
        {ratio && (
          <div className="flex justify-between gap-4 pt-1 border-t border-gray-100 dark:border-gray-700">
            <span className="text-gray-500 dark:text-gray-400">{t('stats.fuelEfficiency.fuelEarnings')}</span>
            <span className={`font-bold ${ratioColor}`}>{ratio}%</span>
          </div>
        )}
        {d.km > 0 && (
          <div className="flex justify-between gap-4">
            <span className="text-gray-500 dark:text-gray-400">{t('shifts.kilometers')}</span>
            <span className="font-medium text-gray-700 dark:text-gray-300">{d.km} km</span>
          </div>
        )}
      </div>
    </div>
  );
};

const FuelEfficiency = ({ deliveryStats, shifts = [], className = '' }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const totalExpenses = deliveryStats?.totalExpenses || 0;
  const totalEarnings = deliveryStats?.totalEarned || 0;

  // Only km ridden on vehicles that burn fuel: bike km would dilute the rate
  const fuelKm = Object.values(deliveryStats?.statsByVehicle || {})
    .filter((v) => v.totalExpenses > 0)
    .reduce((sum, v) => sum + (v.totalKilometers || 0), 0);
  const costPerKm = fuelKm > 0 ? totalExpenses / fuelKm : null;
  const expensesPercentage = totalEarnings > 0 ? (totalExpenses / totalEarnings) * 100 : 0;

  // One dot per shift that had a fuel cost (bike / on-foot shifts would only
  // pile up on the zero line). Built from individual delivery shifts.
  // Firestore delivery shifts use `baseEarnings` and `fuelExpense` as field names.
  const scatterData = useMemo(() => {
    return (shifts || [])
      .filter(s => s.type === 'delivery')
      .map(s => ({
        earnings: getShiftGrossEarnings(s),
        expenses: getShiftFuelExpense(s),
        km: parseFloat(s.kilometers) || 0,
        date: s.date || '',
        platform: s.platform || '',
      }))
      .filter(s => s.earnings > 0 && s.expenses > 0);
  }, [shifts]);

  const hasChart = scatterData.length >= 2;

  return (
    <Card className={`flex flex-col gap-4 ${className}`}>
      {/* Header */}
      <Flex variant="between">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
          <Fuel size={20} style={{ color: colors.primary }} />
          {t('stats.fuelEfficiency.title')}
        </h3>
        {expensesPercentage > 25 && (
          <div className="flex items-center text-[10px] sm:text-xs text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
            <AlertTriangle size={10} className="mr-1 flex-shrink-0" />
            <span className="truncate max-w-[100px] sm:max-w-none">{t('stats.fuelEfficiency.highConsumption')}</span>
          </div>
        )}
      </Flex>

      {/* KPIs beside the chart on wide screens, above it on mobile */}
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
      <div className="grid grid-cols-3 lg:grid-cols-1 gap-2 lg:w-56 lg:flex-shrink-0 lg:content-start">
        <StatTile size="sm" label={t('stats.fuelEfficiency.totalFuel')}>{formatCurrency(totalExpenses)}</StatTile>
        <StatTile size="sm" label={t('stats.fuelEfficiency.percentEarnings')} color={expensesPercentage > 25 ? '#D97706' : undefined}>
          {expensesPercentage.toFixed(1)}%
        </StatTile>
        <StatTile size="sm" label={t('stats.fuelEfficiency.costPerKm')}>
          {costPerKm !== null ? formatCurrencyPrecise(costPerKm) : '—'}
        </StatTile>
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-2">
      {/* Scatter chart — fixed height so ResponsiveContainer works on mobile/iOS/Android */}
      <div style={{ height: 200 }}>
        {!hasChart ? (
          <div className="flex items-center justify-center" style={{ height: 200 }}>
            <p className="text-xs text-gray-400 dark:text-gray-500 text-center leading-relaxed max-w-[180px]">
              {scatterData.length === 0
                ? t('stats.fuelEfficiency.emptyText')
                : t('stats.fuelEfficiency.emptyMin')}
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <ScatterChart margin={{ top: 4, right: 8, bottom: 24, left: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:opacity-20" />
              <XAxis
                type="number"
                dataKey="earnings"
                domain={[(min) => Math.max(0, Math.floor(min * 0.85)), (max) => Math.ceil(max * 1.05)]}
                name={t('stats.fuelEfficiency.earnings')}
                tickFormatter={(v) => formatCurrency(v)}
                allowDecimals={false}
                tick={{ fontSize: 10, fill: '#9ca3af' }}
                label={{
                  value: t('stats.fuelEfficiency.earningsDollar', { currency: getCurrencySymbol() }),
                  position: 'insideBottom',
                  offset: -14,
                  fontSize: 10,
                  fill: '#9ca3af',
                }}
              />
              <YAxis
                type="number"
                dataKey="expenses"
                domain={[(min) => Math.max(0, Math.floor(min * 0.8)), (max) => Math.ceil(max * 1.15)]}
                name={t('stats.fuelEfficiency.fuel')}
                tickFormatter={(v) => formatCurrency(v)}
                allowDecimals={false}
                tick={{ fontSize: 10, fill: '#9ca3af' }}
                label={{
                  value: t('stats.fuelEfficiency.fuelDollar', { currency: getCurrencySymbol() }),
                  angle: -90,
                  position: 'insideLeft',
                  offset: 12,
                  fontSize: 10,
                  fill: '#9ca3af',
                }}
                width={40}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
              <Scatter data={scatterData} isAnimationActive={false}>
                {scatterData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={getDotColor(entry.expenses, entry.earnings)}
                    fillOpacity={0.85}
                    stroke="white"
                    strokeWidth={1.5}
                    r={6}
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Legend */}
      {hasChart && (
        <div className="flex items-center justify-center flex-wrap gap-x-3 gap-y-1 pt-2 border-t border-gray-100 dark:border-gray-700">
          {[
            { color: '#22c55e', label: '<10%' },
            { color: '#3b82f6', label: '10–20%' },
            { color: '#f59e0b', label: '20–30%' },
            { color: '#ef4444', label: '>30%' },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
              <span className="text-[10px] text-gray-500 dark:text-gray-400">{label}</span>
            </div>
          ))}
          <span className="text-[10px] text-gray-400 dark:text-gray-500">{t('stats.fuelEfficiency.fuelEarnings')}</span>
        </div>
      )}
      </div>
      </div>
    </Card>
  );
};

export default FuelEfficiency;
