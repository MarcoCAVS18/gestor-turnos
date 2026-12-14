// src/components/forms/fields/JobPicker.jsx
// Pick the shift's job: chips with each job's colour, or a grouped <select>
// when there are too many to scan at a glance.

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { getInputClasses } from '../base/BaseForm';
import ChipGroup from './ChipGroup';

const MAX_JOB_CHIPS = 8; // beyond this a <select> scans better than chips

const JobPicker = ({ works, value, onChange, error, isMobile, ariaLabel }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  if (works.length <= MAX_JOB_CHIPS) {
    const options = works.map((w) => ({ value: w.id, label: w.name, color: w.color || w.avatarColor || colors.primary }));
    return <ChipGroup options={options} value={value} onChange={onChange} ariaLabel={ariaLabel} />;
  }

  const traditional = works.filter((w) => w.type !== 'delivery');
  const delivery = works.filter((w) => w.type === 'delivery');
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={getInputClasses(isMobile, error)}
      style={{ '--tw-ring-color': colors.primary }}
      aria-label={ariaLabel}
      required
    >
      <option value="">{t('forms.shift.selectWork')}</option>
      {traditional.length > 0 && (
        <optgroup label={t('forms.shift.traditionalWorks')}>
          {traditional.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </optgroup>
      )}
      {delivery.length > 0 && (
        <optgroup label={t('forms.shift.deliveryWorks')}>
          {delivery.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </optgroup>
      )}
    </select>
  );
};

export default JobPicker;
