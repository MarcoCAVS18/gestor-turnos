// src/components/stats/DeliveryMileageDeduction/index.jsx
// Estimated deduction for the period's kilometres (services/mileageDeduction).
// Kilometres with no flat rate (a motorbike in Australia, any vehicle in
// Canada) get no figure: it says how they are claimed instead.

import { useTranslation } from 'react-i18next';
import { Receipt } from 'lucide-react';
import { formatCurrency } from '../../../utils/statsCalculations';
import { getLocaleFromI18n } from '../../../utils/locale';

const DeliveryMileageDeduction = ({ deduction }) => {
  const { t, i18n } = useTranslation();
  if (!deduction) return null;

  const { amount, authority, ratedKm, overCapKm, capKm, actualCostKm } = deduction;
  const km = (n) => Math.round(n).toLocaleString(getLocaleFromI18n(i18n.language));
  const k = (key, opts) => t(`stats.deliverySummary.mileage.${key}`, opts);
  const hasRate = ratedKm + overCapKm > 0;

  const notes = [
    ratedKm > 0 && k('rated', { km: km(ratedKm), authority }),
    overCapKm > 0 && k('overCap', { km: km(overCapKm), cap: km(capKm) }),
    actualCostKm > 0 && k('actualCosts', { km: km(actualCostKm) }),
    k('notAdvice'),
  ].filter(Boolean);

  return (
    <div className="flex items-start gap-3 rounded-xl px-3 py-2.5 border border-dashed border-emerald-300/70 dark:border-emerald-700/60">
      <Receipt size={16} className="mt-0.5 flex-shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2 text-sm">
          <span className="text-gray-700 dark:text-gray-200">{k('title')}</span>
          {hasRate && <span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">{formatCurrency(amount)}</span>}
        </div>
        {notes.map((note) => (
          <p key={note} className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{note}</p>
        ))}
      </div>
    </div>
  );
};

export default DeliveryMileageDeduction;
