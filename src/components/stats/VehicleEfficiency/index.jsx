// src/components/stats/VehicleEfficiency/index.jsx
// Which vehicle pays best once fuel is taken out: net per hour is the headline,
// fuel per km explains the difference. A vehicle with no fuel says so instead
// of showing a meaningless "0.00 km/$".

import { useTranslation } from 'react-i18next';
import { Gauge } from 'lucide-react';
import { formatCurrency, formatCurrencyPrecise } from '../../../utils/currency';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { getVehicleIcon, resolveVehicleId } from '../../delivery/vehicles';
import Card from '../../ui/Card';

const withRates = (v) => {
  const net = (v.totalEarned || 0) - (v.totalExpenses || 0);
  return {
    ...v,
    netPerHour: v.totalHours > 0 ? net / v.totalHours : null,
    fuelPerKm: v.totalExpenses > 0 && v.totalKilometers > 0 ? v.totalExpenses / v.totalKilometers : null,
  };
};

const VehicleEfficiency = ({ vehicleStats }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  const vehicles = Object.values(vehicleStats || {}).map(withRates)
    .sort((a, b) => (b.netPerHour ?? -1) - (a.netPerHour ?? -1));
  if (vehicles.length === 0) return null;

  const best = vehicles.length > 1 && vehicles[0].netPerHour !== null ? vehicles[0].name : null;

  return (
    <Card className="flex flex-col gap-4">
      <h3 className="text-lg font-semibold flex items-center text-gray-800 dark:text-gray-100">
        <Gauge size={20} style={{ color: colors.primary }} className="mr-2" />
        {t('stats.vehicleEfficiency.title')}
      </h3>

      <ul className="space-y-2">
        {vehicles.map((v) => {
          const Icon = getVehicleIcon(v.name);
          const id = resolveVehicleId(v.name);
          const isBest = v.name === best;
          const fuelLine = v.totalExpenses > 0
            ? [
                t('stats.vehicleEfficiency.fuelSpent', { amount: formatCurrency(v.totalExpenses) }),
                v.fuelPerKm !== null && `${formatCurrencyPrecise(v.fuelPerKm)}/km`,
              ].filter(Boolean).join(' · ')
            : t('stats.vehicleEfficiency.noFuel');

          return (
            <li
              key={v.name}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 border ${isBest ? '' : 'border-transparent bg-gray-50 dark:bg-white/5'}`}
              style={isBest ? { borderColor: colors.transparent30, backgroundColor: `${colors.primary}0D` } : undefined}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: `${colors.primary}14`, color: colors.primaryText }}
              >
                <Icon size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-gray-800 dark:text-gray-100 truncate flex items-center gap-2">
                  {id ? t(`stats.vehicleEfficiency.vehicles.${id}`) : v.name}
                  {isBest && (
                    <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-full text-white" style={{ backgroundColor: colors.primaryStrong }}>
                      {t('stats.vehicleEfficiency.best')}
                    </span>
                  )}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 tabular-nums">
                  {t('stats.vehicleEfficiency.shiftsCount', { count: v.shifts })} · {fuelLine}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-lg font-bold tabular-nums text-gray-900 dark:text-white">
                  {v.netPerHour !== null ? formatCurrencyPrecise(v.netPerHour) : '—'}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">{t('stats.vehicleEfficiency.netPerHour')}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
};

export default VehicleEfficiency;
