// src/components/delivery/VehicleSelector/index.jsx
// Vehicle as icon chips: bicycle, motorbike, car, on foot.

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Car } from 'lucide-react';
import { DELIVERY_VEHICLES } from '../../../constants/delivery';
import { VEHICLE_ICONS, resolveVehicleId } from '../vehicles';
import ChipGroup from '../../forms/fields/ChipGroup';
import SectionLabel from '../../forms/fields/SectionLabel';

const VehicleSelector = ({ selectedVehicle, onVehicleSelect, title, error }) => {
  const { t } = useTranslation();
  const label = title || t('forms.work.delivery.vehicle');
  // Older jobs may store the vehicle name instead of its id
  const value = resolveVehicleId(selectedVehicle);

  return (
    <div>
      <SectionLabel>{label}</SectionLabel>
      <ChipGroup
        options={DELIVERY_VEHICLES.map((v) => ({ value: v.id, label: t(`forms.work.delivery.vehicles.${v.id}`), icon: VEHICLE_ICONS[v.id] || Car }))}
        value={value}
        onChange={onVehicleSelect}
        ariaLabel={label}
      />
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
};

export default VehicleSelector;
