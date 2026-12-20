// src/components/australia88/SpecifiedWorkFields/index.jsx
// Postcode + industry inputs of a visa-eligible job, with the 417/462 choice
// (only while it is unset) and the live specified-work check underneath.
// Used by the work form and by the first job of the welcome flow. The work
// form also passes `businessName` and `abn` (employer details for the visa
// record, F-2); without them those inputs are not shown.

import { useTranslation } from 'react-i18next';
import { useApp } from '../../../contexts/AppContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { INDUSTRIES } from '../../../data/specifiedWorkPostcodes';
import { FormGrid, FormField, getInputClasses } from '../../forms/base/BaseForm';
import SpecifiedWorkCheck from '../SpecifiedWorkCheck';
import VisaSubclassField from '../VisaSubclassField';

const labelClass = 'block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1';

const SpecifiedWorkFields = ({ postcode, industry, businessName, abn, abnError, onChange, idPrefix = 'australia88' }) => {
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
      {abn !== undefined && (
        <FormGrid columns={2}>
          <FormField>
            <label htmlFor={`${idPrefix}BusinessName`} className={labelClass}>{t('australia88.employer.businessNameLabel')}</label>
            <input
              id={`${idPrefix}BusinessName`}
              type="text"
              autoComplete="organization"
              value={businessName}
              onChange={(e) => onChange('australia88BusinessName', e.target.value)}
              placeholder={t('australia88.employer.businessNamePlaceholder')}
              className={inputClass}
              style={ringStyle}
            />
          </FormField>
          <FormField>
            <label htmlFor={`${idPrefix}Abn`} className={labelClass}>{t('australia88.employer.abnLabel')}</label>
            <input
              id={`${idPrefix}Abn`}
              type="text"
              inputMode="numeric"
              maxLength={14}
              value={abn}
              onChange={(e) => onChange('australia88Abn', e.target.value.replace(/[^\d ]/g, ''))}
              placeholder="51 824 753 556"
              aria-invalid={Boolean(abnError)}
              className={`${inputClass} ${abnError ? 'border-red-500' : ''}`}
              style={ringStyle}
            />
            {abnError && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{abnError}</p>}
          </FormField>
        </FormGrid>
      )}
      {abn !== undefined && <p className="text-xs text-gray-500 dark:text-gray-400">{t('australia88.employer.hint')}</p>}
    </div>
  );
};

export default SpecifiedWorkFields;
