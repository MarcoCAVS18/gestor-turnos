// src/components/forms/work/WorkForm/index.jsx

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ExternalLink, Receipt } from 'lucide-react';
import { useFormValidation } from '../../../../hooks/useFormValidation';
import { useThemeColors } from '../../../../hooks/useThemeColors';
import { useConfigContext } from '../../../../contexts/ConfigContext';
import { useApp } from '../../../../contexts/AppContext';
import { VALIDATION_RULES } from '../../../../constants/validation';
import ThemeInput from '../../../ui/ThemeInput';
import BaseForm, { FormSection, FormGrid, FormField, FormError, getInputClasses } from '../../base/BaseForm';
import MoneyInput from '../../fields/MoneyInput';
import ColorSwatches from '../../fields/ColorSwatches';
import Disclosure from '../../../ui/Disclosure';
import Switch from '../../../ui/Switch';
import WorkAvatar from '../../../work/WorkAvatar';
import { formatCurrencyExact } from '../../../../utils/currency';
import { DEFAULT_FULL_TIME_DAYS, DEFAULT_STANDARD_DAY_HOURS, getWorkVisaThresholds } from '../../../../services/australia88Service';
import { INDUSTRIES } from '../../../../data/specifiedWorkPostcodes';
import SpecifiedWorkCheck from '../../../australia88/SpecifiedWorkCheck';
import VisaSubclassField from '../../../australia88/VisaSubclassField';

const WorkForm = ({
  id,
  work,
  onSubmit,
  isMobile
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { holidayCountry } = useConfigContext();
  const { works, australia88Subclass } = useApp();
  const isAustraliaMode = holidayCountry === 'AU';
  // Creating (not editing) a second-or-later traditional work — the exact
  // moment a "this job has different taxes" question becomes relevant.
  const isAdditionalWork = !work && (works || []).filter(w => w.type === 'regular').length >= 1;

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: colors.primary,
    baseRate: '',
    australia88Eligible: false,
    australia88FullTimeDays: '',
    australia88StandardDayHours: '',
    australia88Postcode: '',
    australia88Industry: '',
    rates: {
      day: '',
      afternoon: '',
      night: '',
      saturday: '',
      sunday: '',
      holidays: ''
    }
  });

  const validationRules = {
    name: [VALIDATION_RULES.required, VALIDATION_RULES.minLength(2)],
    baseRate: [VALIDATION_RULES.required, VALIDATION_RULES.positiveNumber],
    'rates.day': [VALIDATION_RULES.required, VALIDATION_RULES.positiveNumber],
    'rates.afternoon': [VALIDATION_RULES.required, VALIDATION_RULES.positiveNumber],
    'rates.night': [VALIDATION_RULES.required, VALIDATION_RULES.positiveNumber],
    'rates.saturday': [VALIDATION_RULES.required, VALIDATION_RULES.positiveNumber],
    'rates.sunday': [VALIDATION_RULES.required, VALIDATION_RULES.positiveNumber],
    'rates.holidays': [VALIDATION_RULES.required, VALIDATION_RULES.positiveNumber]
  };

  const { errors, validateForm, handleFieldChange } = useFormValidation(validationRules);

  useEffect(() => {
    if (work) {
      setFormData({
        name: work.name || '',
        description: work.description || '',
        color: work.color || colors.primary,
        baseRate: work.baseRate?.toString() || '',
        australia88Eligible: work.australia88Eligible || false,
        // Legacy jobs stored full-time hours: show the days they translate to.
        australia88FullTimeDays: work.australia88FullTimeDays?.toString()
          || (work.australia88FullTimeHours ? String(getWorkVisaThresholds(work).fullTimeDays) : ''),
        australia88StandardDayHours: work.australia88StandardDayHours?.toString() || '',
        australia88Postcode: work.australia88Postcode || '',
        australia88Industry: work.australia88Industry || '',
        rates: {
          day: work.rates?.day?.toString() || '',
          afternoon: work.rates?.afternoon?.toString() || '',
          night: work.rates?.night?.toString() || '',
          saturday: work.rates?.saturday?.toString() || '',
          sunday: work.rates?.sunday?.toString() || '',
          holidays: work.rates?.holidays?.toString() || ''
        }
      });
    } else {
      // For new jobs, use the default theme color
      setFormData(prev => ({
        ...prev,
        color: colors.primary
      }));
    }
  }, [work, colors.primary]);

  // Normalize comma decimal separator to dot for parseFloat compatibility
  const parseDecimal = (value) => parseFloat(value?.toString().replace(',', '.'));

  const handleInputChange = (field, value) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      // Auto-fill all empty rate fields when baseRate is typed
      if (field === 'baseRate' && value) {
        updated.rates = Object.fromEntries(
          Object.entries(prev.rates).map(([k, v]) => [k, (v === '' || v === prev.baseRate) ? value : v])
        );
      }
      return updated;
    });
    handleFieldChange(field, value);
  };

  const handleRateChange = (type, value) => {
    setFormData(prev => ({
      ...prev,
      rates: {
        ...prev.rates,
        [type]: value
      }
    }));
    handleFieldChange(`rates.${type}`, value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const flatFormData = {
      ...formData,
      'rates.day': formData.rates.day,
      'rates.afternoon': formData.rates.afternoon,
      'rates.night': formData.rates.night,
      'rates.saturday': formData.rates.saturday,
      'rates.sunday': formData.rates.sunday,
      'rates.holidays': formData.rates.holidays
    };

    if (!validateForm(flatFormData)) return;

    // Blank or invalid visa thresholds are stored as null = use the defaults.
    const parseThreshold = (value) => {
      const n = parseDecimal(value);
      return n > 0 ? n : null;
    };

    const completeData = {
      ...formData,
      australia88FullTimeDays: formData.australia88FullTimeDays ? parseInt(formData.australia88FullTimeDays, 10) : null,
      australia88StandardDayHours: parseThreshold(formData.australia88StandardDayHours),
      australia88Postcode: /^\d{4}$/.test(formData.australia88Postcode.trim()) ? formData.australia88Postcode.trim() : null,
      australia88Industry: formData.australia88Industry || null,
      baseRate: parseDecimal(formData.baseRate),
      rates: {
        day: parseDecimal(formData.rates.day),
        afternoon: parseDecimal(formData.rates.afternoon),
        night: parseDecimal(formData.rates.night),
        saturday: parseDecimal(formData.rates.saturday),
        sunday: parseDecimal(formData.rates.sunday),
        holidays: parseDecimal(formData.rates.holidays)
      }
    };

    onSubmit(completeData);
  };

  const rateTypes = [
    { key: 'day', label: t('forms.work.rateDay') },
    { key: 'afternoon', label: t('forms.work.rateAfternoon') },
    { key: 'night', label: t('forms.work.rates.night') },
    { key: 'saturday', label: t('forms.work.rates.saturday') },
    { key: 'sunday', label: t('forms.work.rates.sunday') },
    { key: 'holidays', label: t('forms.work.rates.holiday') },
  ];
  // Rates differ from the base rate: open the section and say so
  const customRates = rateTypes.filter(({ key }) => formData.rates[key] !== '' && formData.rates[key] !== formData.baseRate);
  const rateErrors = rateTypes.some(({ key }) => errors[`rates.${key}`]);
  const previewRate = parseDecimal(formData.baseRate);

  return (
    <BaseForm
      id={id}
      onSubmit={handleSubmit}
      isMobile={isMobile}
    >
      {/* Live preview: how the job will look across the app */}
      <div
        className="flex items-center gap-3 rounded-2xl p-3"
        style={{ background: `linear-gradient(135deg, ${formData.color}1F 0%, ${formData.color}08 100%)` }}
        aria-hidden="true"
      >
        <WorkAvatar name={formData.name || '?'} color={formData.color} size="md" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">{formData.name || t('forms.work.namePlaceholder')}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 tabular-nums">
            {previewRate > 0 ? `${formatCurrencyExact(previewRate)}${t('cards.work.perHour')}` : t('forms.work.previewNoRate')}
          </p>
        </div>
      </div>

      {/* Name */}
      <FormSection>
        <label htmlFor={`${id}-name`} className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2">
          {t('forms.work.name')}
        </label>
        <ThemeInput
          id={`${id}-name`}
          type="text"
          value={formData.name}
          onChange={(e) => handleInputChange('name', e.target.value)}
          className={`rounded-xl ${isMobile ? 'p-3 text-base' : 'px-3 py-2.5 text-base'} ${errors.name ? 'border-red-500' : ''}`}
          placeholder={t('forms.work.namePlaceholder')}
          autoComplete="organization"
          required
        />
        <FormError error={errors.name} size="sm" />
      </FormSection>

      {/* Colour */}
      <FormSection>
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2">{t('forms.work.workColor')}</p>
        <ColorSwatches value={formData.color} onChange={(v) => handleInputChange('color', v)} ariaLabel={t('forms.work.workColor')} />
      </FormSection>

      {/* Base rate */}
      <FormSection>
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2">{t('forms.work.baseHourlyRate')}</p>
        <MoneyInput
          id={`${id}-base`}
          value={formData.baseRate}
          onChange={(v) => handleInputChange('baseRate', v)}
          suffix={t('cards.work.perHour')}
          error={errors.baseRate}
          size="lg"
          required
        />
        {isAdditionalWork && (
          <p className="mt-2 flex items-start gap-1.5 text-xs text-gray-500 dark:text-gray-400">
            <Receipt size={13} className="flex-shrink-0 mt-0.5" style={{ color: colors.primary }} />
            <span>
              {t('forms.work.differentTaxHint')}{' '}
              <Link to="/settings" className="font-medium hover:underline" style={{ color: colors.primary }}>
                {t('forms.work.differentTaxHintLink')}
              </Link>
            </span>
          </p>
        )}
      </FormSection>

      {/* Rates by time and day: filled from the base rate, open to tweak */}
      <Disclosure
        key={work?.id || 'new'}
        label={t('forms.work.ratesByShiftType')}
        hint={customRates.length ? t('forms.work.ratesCustomized', { count: customRates.length }) : t('forms.work.ratesSameAsBase')}
        defaultOpen={customRates.length > 0 || rateErrors}
        className="border-t border-gray-100 dark:border-slate-800 pt-1"
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {rateTypes.map(({ key, label }) => (
            <MoneyInput
              key={key}
              id={`${id}-rate-${key}`}
              label={label}
              value={formData.rates[key]}
              onChange={(v) => handleRateChange(key, v)}
              error={errors[`rates.${key}`]}
            />
          ))}
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">{t('forms.work.ratesHint')}</p>
      </Disclosure>

      {/* Working Holiday Visa — only in Australia mode */}
      {isAustraliaMode && (
        <FormSection className="border-t border-gray-100 dark:border-slate-800 pt-3">
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-gray-800 dark:text-gray-100">
                🇦🇺 {t('australia88.qualifiesDescription')}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {t('australia88.regionalWork')}{' '}
                <a
                  href="https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/work-holiday-417/specified-work"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-medium hover:underline"
                  style={{ color: colors.primary }}
                >
                  {t('australia88.checkHomeAffairs')}
                  <ExternalLink size={10} />
                </a>
              </p>
            </div>
            <Switch
              checked={formData.australia88Eligible}
              onChange={(v) => handleInputChange('australia88Eligible', v)}
            />
          </div>

          {formData.australia88Eligible && (
            <div className="mt-3 space-y-3">
              <FormGrid columns={2}>
                <FormField>
                  <label htmlFor="australia88Postcode" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{t('australia88.check.postcodeLabel')}</label>
                  <input
                    id="australia88Postcode"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    autoComplete="postal-code"
                    value={formData.australia88Postcode}
                    onChange={(e) => handleInputChange('australia88Postcode', e.target.value.replace(/\D/g, ''))}
                    placeholder="4870"
                    className={getInputClasses(isMobile)}
                    style={{ '--tw-ring-color': colors.primary }}
                  />
                </FormField>
                <FormField>
                  <label htmlFor="australia88Industry" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{t('australia88.check.industryLabel')}</label>
                  <select
                    id="australia88Industry"
                    value={formData.australia88Industry}
                    onChange={(e) => handleInputChange('australia88Industry', e.target.value)}
                    className={getInputClasses(isMobile)}
                    style={{ '--tw-ring-color': colors.primary }}
                  >
                    <option value="">{t('australia88.check.industryPlaceholder')}</option>
                    {INDUSTRIES.map((key) => (
                      <option key={key} value={key}>{t(`australia88.check.industries.${key}`)}</option>
                    ))}
                  </select>
                </FormField>
              </FormGrid>
              {!australia88Subclass && <VisaSubclassField />}
              <SpecifiedWorkCheck postcode={formData.australia88Postcode} industry={formData.australia88Industry} />
            </div>
          )}

          {formData.australia88Eligible && (
            <Disclosure
              label={t('forms.work.visaThresholds')}
              defaultOpen={Boolean(formData.australia88FullTimeDays || formData.australia88StandardDayHours)}
              className="mt-2"
            >
              <FormGrid columns={2}>
                <FormField>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{t('australia88.fullTimeDaysLabel')}</label>
                  <select
                    value={formData.australia88FullTimeDays}
                    onChange={(e) => handleInputChange('australia88FullTimeDays', e.target.value)}
                    className={getInputClasses(isMobile)}
                    style={{ '--tw-ring-color': colors.primary }}
                  >
                    <option value="">{t('australia88.fullTimeDaysDefault', { count: DEFAULT_FULL_TIME_DAYS })}</option>
                    {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                      <option key={n} value={String(n)}>{t('australia88.fullTimeDaysOption', { count: n })}</option>
                    ))}
                  </select>
                </FormField>
                <FormField>
                  <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{t('australia88.standardDayHoursLabel')}</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={formData.australia88StandardDayHours}
                    onChange={(e) => handleInputChange('australia88StandardDayHours', e.target.value)}
                    placeholder={String(DEFAULT_STANDARD_DAY_HOURS)}
                    className={getInputClasses(isMobile)}
                    style={{ '--tw-ring-color': colors.primary }}
                  />
                </FormField>
              </FormGrid>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {t('australia88.thresholdsHint', { fullTime: DEFAULT_FULL_TIME_DAYS, day: DEFAULT_STANDARD_DAY_HOURS })}
              </p>
            </Disclosure>
          )}
        </FormSection>
      )}

      {/* Description */}
      <Disclosure
        label={t('forms.work.descriptionOptional')}
        defaultOpen={Boolean(work?.description)}
        className="border-t border-gray-100 dark:border-slate-800 pt-1"
      >
        <textarea
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder={t('forms.work.descriptionPlaceholder')}
          rows={2}
          className={`${getInputClasses(isMobile)} resize-none`}
          style={{ '--tw-ring-color': colors.primary }}
          aria-label={t('forms.work.descriptionOptional')}
        />
      </Disclosure>
    </BaseForm>
  );
};

export default WorkForm;
