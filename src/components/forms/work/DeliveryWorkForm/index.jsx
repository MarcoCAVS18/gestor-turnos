// src/components/forms/work/DeliveryWorkForm/index.jsx
// Create or edit a delivery job: name, platform, vehicle and colour up front,
// with a live preview; tips/fuel tracking and the description below.

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { vehicleNeedsFuel } from '../../../../utils/deliveryUtils';
import { DELIVERY_VEHICLES } from '../../../../constants/delivery';
import BaseForm, { FormSection, FormError, getInputClasses } from '../../base/BaseForm';
import { useThemeColors } from '../../../../hooks/useThemeColors';
import ThemeInput from '../../../ui/ThemeInput';
import Switch from '../../../ui/Switch';
import Disclosure from '../../../ui/Disclosure';
import WorkAvatar from '../../../work/WorkAvatar';
import SectionLabel from '../../fields/SectionLabel';
import ColorSwatches from '../../fields/ColorSwatches';
import PlatformSelector from '../../../delivery/PlatformSelector';
import VehicleSelector from '../../../delivery/VehicleSelector';

const DEFAULT_CONFIG = {
  calculateByKm: false,
  ratePerKm: 0,
  calculateByOrder: true,
  baseRatePerOrder: 0,
  includeTips: true,
  trackFuel: true,
};

const toFormData = (work) => ({
  name: work?.name || '',
  platform: work?.platform || '',
  vehicle: work?.vehicle || '',
  description: work?.description || '',
  avatarColor: work?.avatarColor || '#10B981',
  configuration: work?.configuration || { ...DEFAULT_CONFIG, trackFuel: vehicleNeedsFuel(work?.vehicle || '') },
});

const SettingRow = ({ label, checked, onChange }) => (
  <div className="flex items-center justify-between gap-3 py-1">
    <span className="text-sm text-gray-700 dark:text-gray-200">{label}</span>
    <Switch checked={checked} onChange={onChange} size="sm" />
  </div>
);

const DeliveryWorkForm = ({ id, work, onSubmit, isMobile }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [formData, setFormData] = useState(() => toFormData(work));
  const [errors, setErrors] = useState({});

  useEffect(() => { setFormData(toFormData(work)); }, [work]);

  const setField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
      // Fuel tracking follows the vehicle
      ...(field === 'vehicle' ? { configuration: { ...prev.configuration, trackFuel: vehicleNeedsFuel(value) } } : {}),
    }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };
  const setConfig = (field, value) => setFormData((prev) => ({ ...prev, configuration: { ...prev.configuration, [field]: value } }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!formData.name.trim()) next.name = t('forms.validation.nameRequired');
    if (!formData.platform) next.platform = t('forms.validation.selectPlatform');
    if (!formData.vehicle) next.vehicle = t('forms.validation.selectVehicle');
    setErrors(next);
    if (Object.keys(next).length === 0) onSubmit(formData);
  };

  const showFuel = vehicleNeedsFuel(formData.vehicle);
  const vehicleId = DELIVERY_VEHICLES.find((v) => v.id === formData.vehicle || v.name === formData.vehicle)?.id;
  const previewLine = [formData.platform, vehicleId && t(`forms.work.delivery.vehicles.${vehicleId}`)].filter(Boolean).join(' · ');

  return (
    <BaseForm id={id} onSubmit={handleSubmit} isMobile={isMobile}>
      {/* Live preview */}
      <div
        className="flex items-center gap-3 rounded-2xl p-3"
        style={{ background: `linear-gradient(135deg, ${formData.avatarColor}1F 0%, ${formData.avatarColor}08 100%)` }}
        aria-hidden="true"
      >
        <WorkAvatar name={formData.name || '?'} color={formData.avatarColor} size="md" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">{formData.name || t('forms.work.delivery.namePlaceholder')}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{previewLine || t('works.deliveryWork')}</p>
        </div>
      </div>

      <FormSection>
        <SectionLabel htmlFor={`${id}-name`}>{t('forms.work.name')}</SectionLabel>
        <ThemeInput
          id={`${id}-name`}
          type="text"
          value={formData.name}
          onChange={(e) => setField('name', e.target.value)}
          className={`rounded-xl ${isMobile ? 'p-3 text-base' : 'px-3 py-2.5 text-base'} ${errors.name ? 'border-red-500' : ''}`}
          placeholder={t('forms.work.delivery.namePlaceholder')}
          required
        />
        <FormError error={errors.name} size="sm" />
      </FormSection>

      <PlatformSelector
        selectedPlatform={formData.platform}
        onPlatformSelect={(v) => setField('platform', v)}
        error={errors.platform}
        isMobile={isMobile}
      />

      <VehicleSelector
        selectedVehicle={formData.vehicle}
        onVehicleSelect={(v) => setField('vehicle', v)}
        error={errors.vehicle}
      />

      <FormSection>
        <SectionLabel>{t('forms.work.workColor')}</SectionLabel>
        <ColorSwatches value={formData.avatarColor} onChange={(v) => setField('avatarColor', v)} ariaLabel={t('forms.work.workColor')} />
      </FormSection>

      <FormSection className="border-t border-gray-100 dark:border-slate-800 pt-3">
        <SettingRow label={t('modals.work.includeTips')} checked={formData.configuration.includeTips} onChange={(v) => setConfig('includeTips', v)} />
        {showFuel && (
          <SettingRow label={t('modals.work.trackFuel')} checked={formData.configuration.trackFuel} onChange={(v) => setConfig('trackFuel', v)} />
        )}
      </FormSection>

      <Disclosure
        label={t('forms.work.descriptionOptional')}
        defaultOpen={Boolean(work?.description)}
        className="border-t border-gray-100 dark:border-slate-800 pt-1"
      >
        <textarea
          value={formData.description}
          onChange={(e) => setField('description', e.target.value)}
          placeholder={t('forms.work.delivery.descriptionPlaceholder')}
          rows={2}
          className={`${getInputClasses(isMobile)} resize-none`}
          style={{ '--tw-ring-color': colors.primary }}
          aria-label={t('forms.work.descriptionOptional')}
        />
      </Disclosure>
    </BaseForm>
  );
};

export default DeliveryWorkForm;
