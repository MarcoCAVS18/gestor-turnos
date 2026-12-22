// src/components/delivery/PlatformSelector/index.jsx
// Delivery platform as chips with each platform's colour (a <select> if the
// user has many). The stored value is the platform name.

import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useApp } from '../../../contexts/AppContext';
import ChipGroup from '../../forms/fields/ChipGroup';
import SectionLabel from '../../forms/fields/SectionLabel';
import { getInputClasses } from '../../forms/base/BaseForm';

const MAX_CHIPS = 8;

const PlatformSelector = ({ selectedPlatform, onPlatformSelect, error, isMobile }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { deliveryPlatforms } = useApp();
  const label = t('forms.work.delivery.platform');

  return (
    <div>
      <SectionLabel>{label}</SectionLabel>
      {deliveryPlatforms.length <= MAX_CHIPS ? (
        <ChipGroup
          options={deliveryPlatforms.map((p) => ({ value: p.name, label: p.name, color: p.color }))}
          value={selectedPlatform}
          onChange={onPlatformSelect}
          ariaLabel={label}
        />
      ) : (
        <select
          value={selectedPlatform || ''}
          onChange={(e) => onPlatformSelect(e.target.value)}
          className={getInputClasses(isMobile, error)}
          style={{ '--tw-ring-color': colors.primary }}
          aria-label={label}
        >
          <option value="">{t('forms.work.delivery.selectPlatform')}</option>
          {deliveryPlatforms.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
        </select>
      )}
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
};

export default PlatformSelector;
