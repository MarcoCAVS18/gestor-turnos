// src/components/forms/shift/ShiftForm/index.jsx

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, FileText } from 'lucide-react';
import { hapticMedium, hapticError } from '../../../../services/native/haptics';
import { useThemeColors } from '../../../../hooks/useThemeColors';
import { useApp } from '../../../../contexts/AppContext';
import { calculateShiftHours, toLocalDateKey, addDaysToDateKey, createSafeDate } from '../../../../utils/time';
import { getLocaleFromI18n } from '../../../../utils/locale';
import { getSuggestedShiftTimes } from '../../../../utils/shiftUtils';
import BaseForm, { FormSection, FormLabel, FormError, getInputClasses } from '../../base/BaseForm';
import ChipGroup from '../../fields/ChipGroup';
import TimeRangeField from '../../fields/TimeRangeField';
import Disclosure from '../../../ui/Disclosure';
import BulkShiftOptions from '../BulkShiftOptions';

const OTHER_DATE = '__other';
const MAX_JOB_CHIPS = 8; // beyond this a <select> scans better than chips

const SectionLabel = ({ children }) => (
  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2">{children}</p>
);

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
  initialDate,
  onSummaryChange,
}) => {
  const { t, i18n } = useTranslation();
  const colors = useThemeColors();
  const { smokoEnabled, smokoMinutes, shifts = [], calculatePayment } = useApp();
  const [showDateInput, setShowDateInput] = useState(false);
  const dateInputRef = useRef(null);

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

  // Live summary for the modal footer: paid time and estimated pay
  useEffect(() => {
    if (!onSummaryChange) return;
    if (!duration || !formData.workId) { onSummaryChange(null); return; }
    const estimate = calculatePayment?.({ ...formData, type: 'regular', date: formData.startDate });
    onSummaryChange({
      paidMinutes: duration.actualMinutes,
      breakMinutes: duration.smokoApplied ? duration.minutesDiscounted : 0,
      earnings: estimate?.totalWithDiscount ?? null,
    });
  }, [duration?.actualMinutes, duration?.smokoApplied, formData, calculatePayment, onSummaryChange]); // eslint-disable-line react-hooks/exhaustive-deps

  // Archived jobs are hidden from the picker, except the one this shift already uses
  const selectableWorks = works.filter(w => w.active !== false || w.id === formData.workId || w.id === shift?.workId);
  const traditionalWorks = selectableWorks.filter(w => w.type !== 'delivery');
  const deliveryWork = selectableWorks.filter(w => w.type === 'delivery');

  // ── Quick picks ─────────────────────────────────────────────────────────
  const todayKey = toLocalDateKey();
  const quickDates = [
    { value: addDaysToDateKey(todayKey, -1), label: t('forms.fields.yesterday') },
    { value: todayKey, label: t('forms.fields.today') },
    { value: addDaysToDateKey(todayKey, 1), label: t('forms.fields.tomorrow') },
  ];
  const isQuickDate = quickDates.some((d) => d.value === formData.startDate);
  const otherDateLabel = formData.startDate && !isQuickDate
    ? createSafeDate(formData.startDate).toLocaleDateString(getLocaleFromI18n(i18n.language), { weekday: 'short', day: 'numeric', month: 'short' })
    : t('forms.fields.pickDate');
  const dateOptions = [...quickDates, { value: OTHER_DATE, label: otherDateLabel, icon: Calendar }];

  const pickDate = (value) => {
    if (value === OTHER_DATE) {
      setShowDateInput(true);
      requestAnimationFrame(() => {
        const el = dateInputRef.current;
        el?.focus();
        try { el?.showPicker?.(); } catch { /* not supported */ }
      });
      return;
    }
    setShowDateInput(false);
    handleInputChange('startDate', value);
  };

  const breakValues = [0, 15, 30, 45, 60];
  const currentBreak = formData.hadBreak ? Number(formData.breakMinutes) || 0 : 0;
  if (!breakValues.includes(currentBreak)) breakValues.push(currentBreak);
  const breakOptions = breakValues.sort((x, y) => x - y).map((m) => ({
    value: m,
    label: m === 0 ? t('forms.fields.noBreak') : t('forms.fields.minutes', { n: m }),
  }));
  const setBreak = (m) => {
    setFormData((prev) => ({ ...prev, hadBreak: m > 0, breakMinutes: m > 0 ? m : prev.breakMinutes }));
  };

  const jobOptions = selectableWorks.map((w) => ({ value: w.id, label: w.name, color: w.color || w.avatarColor || colors.primary }));

  return (
    <BaseForm
      id={id}
      onSubmit={handleSubmit}
      isMobile={isMobile}
    >
      {/* Job */}
      <FormSection>
        <SectionLabel>{t('forms.fields.job')}</SectionLabel>
        {jobOptions.length <= MAX_JOB_CHIPS ? (
          <ChipGroup
            options={jobOptions}
            value={formData.workId}
            onChange={(v) => handleInputChange('workId', v)}
            ariaLabel={t('forms.fields.job')}
          />
        ) : (
          <select
            value={formData.workId}
            onChange={(e) => handleInputChange('workId', e.target.value)}
            className={getInputClasses(isMobile, errors.workId)}
            style={{ '--tw-ring-color': colors.primary }}
            aria-label={t('forms.fields.job')}
            required
          >
            <option value="">{t('forms.shift.selectWork')}</option>
            {traditionalWorks.length > 0 && (
              <optgroup label={t('forms.shift.traditionalWorks')}>
                {traditionalWorks.map(work => <option key={work.id} value={work.id}>{work.name}</option>)}
              </optgroup>
            )}
            {deliveryWork.length > 0 && (
              <optgroup label={t('forms.shift.deliveryWorks')}>
                {deliveryWork.map(work => <option key={work.id} value={work.id}>{work.name}</option>)}
              </optgroup>
            )}
          </select>
        )}
        <FormError error={errors.workId} />
      </FormSection>

      {/* Date */}
      <FormSection>
        <SectionLabel>{t('forms.fields.date')}</SectionLabel>
        <ChipGroup
          options={dateOptions}
          value={isQuickDate && !showDateInput ? formData.startDate : OTHER_DATE}
          onChange={pickDate}
          ariaLabel={t('forms.fields.date')}
        />
        <input
          ref={dateInputRef}
          type="date"
          value={formData.startDate}
          onChange={(e) => handleInputChange('startDate', e.target.value)}
          className={`${getInputClasses(isMobile, errors.startDate)} mt-2 ${showDateInput ? '' : 'sr-only'}`}
          style={{ '--tw-ring-color': colors.primary }}
          aria-label={t('forms.shift.startDate')}
          tabIndex={showDateInput ? 0 : -1}
          required
        />
        <FormError error={errors.startDate} />
      </FormSection>

      {/* Times */}
      <FormSection>
        <TimeRangeField
          idPrefix={id || 'shift'}
          start={formData.startTime}
          end={formData.endTime}
          onStartChange={(v) => handleInputChange('startTime', v)}
          onEndChange={(v) => handleInputChange('endTime', v)}
          startError={errors.startTime}
          endError={errors.endTime}
        />
      </FormSection>

      {/* Break */}
      {smokoEnabled && (
        <FormSection>
          <SectionLabel>{t('forms.shift.break')}</SectionLabel>
          <ChipGroup options={breakOptions} value={currentBreak} onChange={setBreak} ariaLabel={t('forms.shift.break')} />
        </FormSection>
      )}

      {/* Optional: notes and repeat */}
      <Disclosure
        label={t('forms.fields.moreOptions')}
        hint={!shift && onBulkToggle ? t('forms.fields.moreOptionsHint') : t('forms.shift.notes')}
        defaultOpen={Boolean(shift?.notes) || isBulkEnabled}
        className="border-t border-gray-100 dark:border-slate-800 pt-1"
      >
        <FormSection>
          <FormLabel icon={FileText}>{t('forms.shift.notes')}</FormLabel>
          <textarea
            value={formData.notes}
            onChange={(e) => handleInputChange('notes', e.target.value)}
            placeholder={t('forms.shift.notesPlaceholder')}
            className={`${getInputClasses(isMobile)} border-gray-300 resize-none`}
            style={{ '--tw-ring-color': colors.primary }}
            rows={2}
          />
        </FormSection>

        {!shift && onBulkToggle && (
          <BulkShiftOptions isEnabled={isBulkEnabled} onToggle={onBulkToggle} />
        )}
      </Disclosure>
    </BaseForm>
  );
};

export default ShiftForm;
