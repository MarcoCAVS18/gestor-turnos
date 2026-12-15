// src/components/australia88/SpecifiedWorkFields/index.jsx
// Postcode + industry inputs of a visa-eligible job, with the 417/462 choice
// (only while it is unset) and the live specified-work check underneath.
// Used by the work form and by the first job of the welcome flow.

import { useTranslation } from 'react-i18next';
import { useApp } from '../../../contexts/AppContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { INDUSTRIES } from '../../../data/specifiedWorkPostcodes';
import { FormGrid, FormField, getInputClasses } from '../../forms/base/BaseForm';
import SpecifiedWorkCheck from '../SpecifiedWorkCheck';
import VisaSubclassField from '../VisaSubclassField';

const labelClass = 'block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1';

const SpecifiedWorkFields = ({ postcode, industry, onChange, idPrefix = 'australia88' }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const isMobile = useIsMobile();
  const { australia88Subclass } = useApp();
  const inputClass = getInputClasses(isMobile);
  const ringStyle = { '--tw-ring-color': colors.primary };

  return (
    <div className="space-y-3">
      <FormGrid columns={2}>
        <FormField>
          <label htmlFor={`${idPrefix}Postcode`} className={labelClass}>{t('australia88.check.postcodeLabel')}</label>
          <input
            id={`${idPrefix}Postcode`}
            type="text"
            inputMode="numeric"
            maxLength={4}
            autoComplete="postal-code"
            value={postcode}
            onChange={(e) => onChange('australia88Postcode', e.target.value.replace(/\D/g, ''))}
            placeholder="4870"
            className={inputClass}
            style={ringStyle}
          />
        </FormField>
        <FormField>
          <label htmlFor={`${idPrefix}Industry`} className={labelClass}>{t('australia88.check.industryLabel')}</label>
          <select
            id={`${idPrefix}Industry`}
            value={industry}
            onChange={(e) => onChange('australia88Industry', e.target.value)}
            className={inputClass}
            style={ringStyle}
          >
            <option value="">{t('australia88.check.industryPlaceholder')}</option>
            {INDUSTRIES.map((key) => (
              <option key={key} value={key}>{t(`australia88.check.industries.${key}`)}</option>
            ))}
          </select>
        </FormField>
      </FormGrid>
      {!australia88Subclass && <VisaSubclassField />}
      <SpecifiedWorkCheck postcode={postcode} industry={industry} />
    </div>
  );
};

export default SpecifiedWorkFields;
