// src/components/forms/shift/ShiftForm/index.jsx

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Briefcase, Calendar, Clock, FileText, Coffee, Pencil, Check } from 'lucide-react';
import Switch from '../../../ui/Switch';
import { hapticMedium, hapticError } from '../../../../services/native/haptics';
import { useThemeColors } from '../../../../hooks/useThemeColors';
import { useApp } from '../../../../contexts/AppContext';
import { calculateShiftHours, toLocalDateKey, addDaysToDateKey } from '../../../../utils/time';
import { getSuggestedShiftTimes } from '../../../../utils/shiftUtils';
import BaseForm, { FormSection, FormGrid, FormField, FormLabel, FormError, getInputClasses } from '../../base/BaseForm';
import Flex from '../../../ui/Flex';
import BulkShiftOptions from '../BulkShiftOptions';

const ShiftForm = ({
  id,
  shift,
  workId,
  works = [],
  onSubmit,
  onWorkChange,
  onDirtyChange,
  onBulkToggle,
  isBulkEnabled = false,
  isMobile = false,
  initialDate
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { smokoEnabled, smokoMinutes, shifts = [] } = useApp();

  const [initialFormData, setInitialFormData] = useState(null);
  const [formData, setFormData] = useState({
    workId: workId || '',
    startDate: '',
    startTime: '',
    endTime: '',
    crossesMidnight: false,
    endDate: '',
    hadBreak: true, // NEW - by default assumes break was taken
    breakMinutes: smokoMinutes, // NEW - editable
    notes: ''
  });

  const [isEditingBreak, setIsEditingBreak] = useState(false);
  const [errors, setErrors] = useState({});

  // Effect to detect if the form is "dirty" (modified)
  useEffect(() => {
    if (!initialFormData || !onDirtyChange) return;

    // Only considered dirty if it is an existing shift
    if (shift) {
      const isDirty =
        formData.workId !== initialFormData.workId ||
        formData.startDate !== initialFormData.startDate ||
        formData.startTime !== initialFormData.startTime ||
        formData.endTime !== initialFormData.endTime ||
        formData.hadBreak !== initialFormData.hadBreak ||
        Number(formData.breakMinutes) !== Number(initialFormData.breakMinutes) ||
        formData.notes !== initialFormData.notes;
      onDirtyChange(isDirty);
    } else {
      onDirtyChange(true); // For new shifts, the button is always active
    }
  }, [formData, initialFormData, onDirtyChange, shift]);


  // Function to calculate shift duration - USING CENTRALIZED UTILITY
  const calculateShiftDuration = useCallback(() => {
    if (!formData.startTime || !formData.endTime) return null;

    const totalHours = calculateShiftHours(formData.startTime, formData.endTime);
    const totalMinutes = Math.round(totalHours * 60);

    // Apply smoko discount if enabled
    let actualMinutes = totalMinutes;
    const breakDuration = formData.breakMinutes || 0;

    if (smokoEnabled && formData.hadBreak && totalMinutes > breakDuration) {
      actualMinutes = totalMinutes - breakDuration;
    }

    return {
      totalMinutes,
      actualMinutes,
      hours: Math.floor(actualMinutes / 60),
      minutes: actualMinutes % 60,
      smokoApplied: smokoEnabled && formData.hadBreak && totalMinutes > breakDuration,
      minutesDiscounted: breakDuration
    };
  }, [formData.startTime, formData.endTime, formData.hadBreak, smokoEnabled, formData.breakMinutes]);

  const duration = calculateShiftDuration();

  // Detect night shifts automatically
  useEffect(() => {
    if (formData.startTime && formData.endTime) {
      const [startHour] = formData.startTime.split(':').map(Number);
      const [endHour] = formData.endTime.split(':').map(Number);
      
      const isNightShift = startHour > endHour;
      
      if (isNightShift !== formData.crossesMidnight) {
        setFormData(prev => ({
          ...prev,
          crossesMidnight: isNightShift,
          endDate: isNightShift && prev.startDate 
            ? calculateEndDate(prev.startDate)
            : ''
        }));
      }
    }
  }, [formData.startTime, formData.endTime, formData.startDate, formData.crossesMidnight]);

  const calculateEndDate = (startDate) => addDaysToDateKey(startDate, 1);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.workId) {
      newErrors.workId = t('forms.shift.validation.selectWork');
    }
    if (!formData.startDate) {
      newErrors.startDate = t('forms.shift.validation.dateRequired');
    }
    if (!formData.startTime) {
      newErrors.startTime = t('forms.shift.validation.startTimeRequired');
    }
    if (!formData.endTime) {
      newErrors.endTime = t('forms.shift.validation.endTimeRequired');
    } else if (formData.startTime && formData.startTime === formData.endTime) {
      newErrors.endTime = t('forms.shift.validation.sameAsStart');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      hapticMedium();
      onSubmit(formData);
    } else {
      hapticError();
    }
  };

  const handleInputChange = useCallback((field, value) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };

      // When enabling hadBreak and breakMinutes is 0, use the configured default
      if (field === 'hadBreak' && value === true && prev.breakMinutes === 0) {
        newData.breakMinutes = smokoMinutes;
      }

      return newData;
    });

    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }

    // Notify parent component of work change
    if (field === 'workId') {
      onWorkChange?.(value);
    }
  }, [errors, onWorkChange, smokoMinutes]);

  // Times proposed from the job's last shift (quick add). Kept so a job change
  // can tell proposed times (safe to replace) from ones the user typed.
  const suggestedRef = useRef(null);
  const workIdRef = useRef(workId);
  workIdRef.current = workId;

  // Initialize form once per shift / opening. The job is read from a ref:
  // a job change must not reset the date and times already entered.
  useEffect(() => {
    let initialData;
    if (shift) {
      initialData = {
        workId: shift.workId || '',
        startDate: shift.startDate || shift.date || '',
        startTime: shift.startTime || '',
        endTime: shift.endTime || '',
        crossesMidnight: shift.crossesMidnight || false,
        endDate: shift.endDate || '',
        hadBreak: shift.hadBreak !== undefined ? shift.hadBreak : true,
        breakMinutes: shift.breakMinutes !== undefined ? shift.breakMinutes : smokoMinutes,
        notes: shift.notes || ''
      };
    } else {
      const dateStr = initialDate 
        ? (initialDate instanceof Date ? toLocalDateKey(initialDate) : initialDate)
        : toLocalDateKey();

      const currentWorkId = workIdRef.current || '';
      const suggested = getSuggestedShiftTimes(shifts, currentWorkId);
      suggestedRef.current = suggested;

      initialData = {
        workId: currentWorkId,
        startDate: dateStr,
        startTime: '',
        endTime: '',
        crossesMidnight: false,
        endDate: '',
        hadBreak: true,
        breakMinutes: smokoMinutes,
        notes: '',
        ...suggested
      };
    }
    setFormData(initialData);
    setInitialFormData(initialData);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- shifts/workId read at open time only, see above
  }, [shift, initialDate, smokoMinutes]);

  // Job changed (preselected by the modal or picked by the user) on a new
  // shift: switch it and propose that job's last times, unless the user
  // already typed their own.
  useEffect(() => {
    if (shift) return;
    setFormData(prev => {
      if ((workId || '') === prev.workId) return prev;
      const previous = suggestedRef.current;
      const untouched =
        (!prev.startTime && !prev.endTime) ||
        (previous && prev.startTime === previous.startTime && prev.endTime === previous.endTime);
      const next = { ...prev, workId: workId || '' };
      if (!untouched) return next;
      const suggested = getSuggestedShiftTimes(shifts, workId);
      suggestedRef.current = suggested;
      return {
        ...next,
        startTime: suggested?.startTime || '',
        endTime: suggested?.endTime || '',
        hadBreak: suggested?.hadBreak ?? true,
        breakMinutes: suggested?.breakMinutes ?? smokoMinutes,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- react to job changes only
  }, [workId]);

  // Archived jobs are hidden from the picker, except the one this shift already uses
  const selectableWorks = works.filter(w => w.active !== false || w.id === formData.workId || w.id === shift?.workId);
  const traditionalWorks = selectableWorks.filter(w => w.type !== 'delivery');
  const deliveryWork = selectableWorks.filter(w => w.type === 'delivery');

  return (
    <BaseForm
      id={id}
      onSubmit={handleSubmit}
      isMobile={isMobile}
    >
      {/* Work selection */}
      <FormSection>
        <FormLabel icon={Briefcase}>{t('forms.shift.work')}</FormLabel>
        <select
          value={formData.workId}
          onChange={(e) => handleInputChange('workId', e.target.value)}
          className={getInputClasses(isMobile, errors.workId)}
          style={{ '--tw-ring-color': colors.primary }}
          required
        >
          <option value="">{t('forms.shift.selectWork')}</option>

          {traditionalWorks.length > 0 && (
            <optgroup label={t('forms.shift.traditionalWorks')}>
              {traditionalWorks.map(work => (
                <option key={work.id} value={work.id}>
                  {work.name}
                </option>
              ))}
            </optgroup>
          )}

          {deliveryWork.length > 0 && (
            <optgroup label={t('forms.shift.deliveryWorks')}>
              {deliveryWork.map(work => (
                <option key={work.id} value={work.id}>
                  {work.name}
                </option>
              ))}
            </optgroup>
          )}
        </select>
        <FormError error={errors.workId} />
      </FormSection>

      {/* RESPONSIVE DATE CONTAINER */}
      <FormGrid columns={2}>
        {/* Start date */}
        <FormField className={!formData.crossesMidnight ? 'col-span-2' : ''}>
          <FormLabel icon={Calendar}>{t('forms.shift.startDate')}</FormLabel>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) => handleInputChange('startDate', e.target.value)}
            className={getInputClasses(isMobile, errors.startDate)}
            style={{ '--tw-ring-color': colors.primary }}
            required
          />
          <FormError error={errors.startDate} />
        </FormField>

        {/* End date - only show if it's a night shift */}
        {formData.crossesMidnight && (
          <FormField>
            <FormLabel icon={Calendar}>{t('forms.shift.endDate')}</FormLabel>
            <input
              type="date"
              value={formData.endDate || calculateEndDate(formData.startDate)}
              onChange={(e) => handleInputChange('endDate', e.target.value)}
              className={getInputClasses(isMobile)}
              style={{ '--tw-ring-color': colors.primary }}
              disabled
            />
          </FormField>
        )}
      </FormGrid>

      {/* RESPONSIVE TIME CONTAINER */}
      <FormGrid columns={2}>
        {/* Start time */}
        <FormField>
          <FormLabel icon={Clock}>{t('forms.shift.startTime')}</FormLabel>
          <input
            type="time"
            value={formData.startTime}
            onChange={(e) => handleInputChange('startTime', e.target.value)}
            className={getInputClasses(isMobile, errors.startTime)}
            style={{ '--tw-ring-color': colors.primary }}
            required
          />
          <FormError error={errors.startTime} />
        </FormField>

        {/* End time */}
        <FormField>
          <FormLabel icon={Clock}>{t('forms.shift.endTime')}</FormLabel>
          <input
            type="time"
            value={formData.endTime}
            onChange={(e) => handleInputChange('endTime', e.target.value)}
            className={getInputClasses(isMobile, errors.endTime)}
            style={{ '--tw-ring-color': colors.primary }}
            required
          />
          <FormError error={errors.endTime} />
        </FormField>
      </FormGrid>

{/* BREAK (SMOKO) SECTION - SIMPLIFIED */}
{smokoEnabled && duration && duration.totalMinutes > 0 && (
  <div className="w-full">
    <div
      className="rounded-lg border p-3"
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border
      }}
    >
      {/* Header with toggle */}
      <Flex variant="between" className="mb-3">
        <div className="flex items-center gap-2">
          <Coffee
            size={16}
            style={{ color: colors.primary }}
          />
          <span className="text-sm font-medium" style={{ color: colors.text }}>
            {t('forms.shift.break')}
          </span>
        </div>

        {/* Toggle Switch */}
        <Switch
          checked={formData.hadBreak}
          onChange={(v) => handleInputChange('hadBreak', v)}
        />
      </Flex>

      {/* Break configuration - Only show if enabled */}
      {formData.hadBreak && (
        <div className="space-y-2">
          {/* Break minutes editor */}
          <div className="flex items-center justify-between p-2 rounded" style={{ backgroundColor: colors.surface2 }}>
            <span className="text-xs" style={{ color: colors.textSecondary }}>
              {t('forms.shift.breakDuration')}
            </span>
            {isEditingBreak ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={formData.breakMinutes}
                  onChange={(e) => handleInputChange('breakMinutes', e.target.value === '' ? 0 : parseInt(e.target.value, 10))}
                  className="py-1 px-2 w-16 text-center text-xs font-semibold rounded border"
                  style={{
                    backgroundColor: colors.surface,
                    color: colors.text,
                    borderColor: colors.border
                  }}
                  autoFocus
                  onBlur={() => setIsEditingBreak(false)}
                />
                <button
                  type="button"
                  onClick={() => setIsEditingBreak(false)}
                  style={{ color: colors.primary }}
                >
                  <Check size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold" style={{ color: colors.text }}>
                  {formData.breakMinutes} {t('settings.smoko.minutes')}
                </span>
                <button
                  type="button"
                  onClick={() => setIsEditingBreak(true)}
                  style={{ color: colors.textSecondary }}
                  className="hover:opacity-70"
                >
                  <Pencil size={12} />
                </button>
              </div>
            )}
          </div>

          {/* Paid time result */}
          <div className="flex items-center justify-between p-2 rounded border" style={{
            backgroundColor: colors.surface2,
            borderColor: colors.primary + '20'
          }}>
            <span className="text-xs font-medium" style={{ color: colors.primary }}>
              {t('forms.shift.paidTime')}
            </span>
            <span className="text-xs font-bold" style={{ color: colors.primary }}>
              {duration.hours}h {duration.minutes}min
            </span>
          </div>
        </div>
      )}
    </div>
  </div>
)}

      {/* Notes field */}
      <FormSection>
        <FormLabel icon={FileText}>{t('forms.shift.notes')}</FormLabel>
        <textarea
          value={formData.notes}
          onChange={(e) => handleInputChange('notes', e.target.value)}
          placeholder={t('forms.shift.notesPlaceholder')}
          className={`${getInputClasses(isMobile)} border-gray-300 resize-none`}
          style={{ '--tw-ring-color': colors.primary }}
          rows={3}
        />
      </FormSection>

      {/* Bulk Shift Options - Only show for new shifts (not editing), placed after Notes */}
      {!shift && onBulkToggle && (
        <BulkShiftOptions
          isEnabled={isBulkEnabled}
          onToggle={onBulkToggle}
        />
      )}

    </BaseForm>
  );
};

export default ShiftForm;
