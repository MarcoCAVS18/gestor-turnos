// src/components/shared/WorkPreviewCard/index.jsx
// The job someone shared with you, before you add it. Reads like a pay sheet:
// one line per rate, amounts aligned on the right so they compare at a glance.

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Briefcase, Truck } from 'lucide-react';
import { formatCurrencyExact } from '../../../utils/currency';
import { getVehicleIcon, resolveVehicleId } from '../../delivery/vehicles';
import Card from '../../ui/Card';
import Badge from '../../ui/Badge';
import Flex from '../../ui/Flex';

const RATE_LABELS = [
  ['day', 'common.day'],
  ['afternoon', 'common.afternoon'],
  ['night', 'common.night'],
  ['saturday', 'common.saturday'],
  ['sunday', 'common.sunday'],
  ['holidays', 'shifts.holiday'],
];

const Line = ({ label, children }) => (
  <div className="flex items-baseline justify-between gap-4 py-2.5">
    <dt className="text-sm text-gray-600 dark:text-gray-400">{label}</dt>
    <dd className="min-w-0 break-words text-right font-semibold tabular-nums text-gray-900 dark:text-gray-100">{children}</dd>
  </div>
);

const HourlyRates = ({ work }) => {
  const { t } = useTranslation();
  const perHour = (amount) => `${formatCurrencyExact(amount)}/${t('common.perHour')}`;
  const rates = RATE_LABELS.filter(([key]) => work.rates?.[key]);

  return (
    <>
      {work.baseRate ? (
        <div className="flex items-baseline justify-between gap-4 pb-3">
          <dt className="text-sm text-gray-600 dark:text-gray-400">{t('shared.workPreview.baseRate')}</dt>
          <dd className="text-2xl font-bold tabular-nums text-gray-900 dark:text-gray-100">{perHour(work.baseRate)}</dd>
        </div>
      ) : null}
      {rates.map(([key, label]) => <Line key={key} label={t(label)}>{perHour(work.rates[key])}</Line>)}
    </>
  );
};

const DeliveryDetails = ({ work }) => {
  const { t } = useTranslation();
  const vehicleId = resolveVehicleId(work.vehicle);
  const VehicleIcon = getVehicleIcon(work.vehicle);

  return (
    <>
      {work.platform && <Line label={t('shared.workPreview.platform')}>{work.platform}</Line>}
      {work.vehicle && (
        <Line label={t('shared.workPreview.vehicle')}>
          <span className="inline-flex items-center gap-2">
            {vehicleId && <VehicleIcon size={16} aria-hidden="true" />}
            {vehicleId ? t(`stats.vehicleEfficiency.vehicles.${vehicleId}`) : work.vehicle}
          </span>
        </Line>
      )}
      <Line label={t('shared.workPreview.jobType')}>{t('shared.workPreview.variableEarnings')}</Line>
    </>
  );
};

const WorkPreviewCard = ({ work }) => {
  const { t } = useTranslation();
  if (!work) return null;

  const isDelivery = work.type === 'delivery';
  const JobIcon = isDelivery ? Truck : Briefcase;

  return (
    <Card padding="lg">
      <div className="mb-5 flex items-center gap-4">
        {/* The job's own colour, the same one it gets in the app once added */}
        <Flex variant="center" className="h-12 w-12 flex-shrink-0 rounded-lg" style={{ backgroundColor: work.color }}>
          <JobIcon className="h-6 w-6 text-white" aria-hidden="true" />
        </Flex>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="min-w-0 break-words text-xl font-bold text-gray-800 dark:text-gray-100">{work.name}</h2>
            {isDelivery && <Badge variant="success" size="xs" rounded>{t('nav.delivery')}</Badge>}
          </div>
          {work.description && <p className="mt-0.5 text-sm text-gray-600 dark:text-gray-400">{work.description}</p>}
        </div>
      </div>

      <dl className="divide-y divide-gray-200 dark:divide-slate-700">
        {isDelivery ? <DeliveryDetails work={work} /> : <HourlyRates work={work} />}
      </dl>
    </Card>
  );
};

export default WorkPreviewCard;
