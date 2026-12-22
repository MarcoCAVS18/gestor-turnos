// src/components/forms/shift/DeliveryShiftForm/index.jsx

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { useThemeColors } from '../../../../hooks/useThemeColors';
import { vehicleNeedsFuel } from '../../../../utils/deliveryUtils';
import { toLocalDateKey, calculateShiftHours } from '../../../../utils/time';
import { getSuggestedShiftTimes } from '../../../../utils/shiftUtils';
import { useApp } from '../../../../contexts/AppContext';
import BaseForm, { FormSection, FormError, getInputClasses } from '../../base/BaseForm';
import JobPicker from '../../fields/JobPicker';
import DateChipsField from '../../fields/DateChipsField';
import SectionLabel from '../../fields/SectionLabel';
import TimeRangeField from '../../fields/TimeRangeField';
import OverlapNotice from '../../fields/OverlapNotice';
import MoneyInput from '../../fields/MoneyInput';
import Disclosure from '../../../ui/Disclosure';

// Text inputs (decimal keypad) may come with a comma: "12,50"
const toNumber = (v) => parseFloat(String(v ?? '').replace(',', '.')) || 0;

const DeliveryShiftForm = ({
  id,
  shift,
  workId,
  works = [],
  onSubmit,
  onWorkChange,
  onDirtyChange,
  isMobile = false,
  initialDate,
  onSummaryChange,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { deliveryShifts = [] } = useApp();
  const workIdRef = useRef(workId);
  workIdRef.current = workId;
  const suggestedRef = useRef(null);

  const [initialFormData, setInitialFormData] = useState(null);
  const [formData, setFormData] = useState({
    workId: workId || '',
    startDate: '',
    startTime: '',
    endTime: '',
    baseEarnings: '',
    tips: '',
    orderCount: '',
    kilometers: '',
    fuelExpense: '',
    notes: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!initialFormData || !onDirtyChange) return;

    if (shift) {
      const isDirty =
        formData.workId !== initialFormData.workId ||
        formData.startDate !== initialFormData.startDate ||
        formData.startTime !== initialFormData.startTime ||
        formData.endTime !== initialFormData.endTime ||
        String(formData.baseEarnings) !== String(initialFormData.baseEarnings) ||
        String(formData.tips) !== String(initialFormData.tips) ||
        String(formData.orderCount) !== String(initialFormData.orderCount) ||
        String(formData.kilometers) !== String(initialFormData.kilometers) ||
        String(formData.fuelExpense) !== String(initialFormData.fuelExpense) ||
        formData.notes !== initialFormData.notes;
      onDirtyChange(isDirty);
    } else {
      onDirtyChange(true);
    }
  }, [formData, initialFormData, onDirtyChange, shift]);

  const selectedWork = works.find(t => t.id === formData.workId);
  const showFuel = selectedWork ? vehicleNeedsFuel(selectedWork.vehicle) : true;

  useEffect(() => {
    let initialData;
    if (shift) {
      initialData = {
        workId: shift.workId || '',
        startDate: shift.startDate || shift.date || '',
        startTime: shift.startTime || '',
        endTime: shift.endTime || '',
        baseEarnings: (shift.baseEarnings ?? shift.totalEarnings)?.toString() || '',
        tips: shift.tips?.toString() || '',
        orderCount: shift.orderCount?.toString() || '',
        kilometers: shift.kilometers?.toString() || '',
        fuelExpense: shift.fuelExpense?.toString() || '',
        notes: shift.notes || ''
      };
    } else {
      const dateStr = initialDate instanceof Date
        ? toLocalDateKey(initialDate)
        : (initialDate || toLocalDateKey());
      // Times of this job's last shift: most delivery runs repeat
      const suggested = getSuggestedShiftTimes(deliveryShifts, workIdRef.current);
      suggestedRef.current = suggested;
      initialData = {
        workId: workIdRef.current || '',
        startDate: dateStr,
        startTime: suggested?.startTime || '',
        endTime: suggested?.endTime || '',
        baseEarnings: '',
        tips: '',
        orderCount: '',
        kilometers: '',
        fuelExpense: '',
        notes: ''
      };
    }
    setFormData(initialData);
    setInitialFormData(initialData);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- shifts/workId read at open time only
  }, [shift, initialDate]);

  // Job changed on a new shift: switch it without wiping what was typed, and
  // propose that job's last times unless the user already wrote their own.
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
      const suggested = getSuggestedShiftTimes(deliveryShifts, workId);
      suggestedRef.current = suggested;
      return { ...next, startTime: suggested?.startTime || '', endTime: suggested?.endTime || '' };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- react to job changes only
  }, [workId]);

  useEffect(() => {
    if (!showFuel && formData.fuelExpense) {
      setFormData(prev => ({ ...prev, fuelExpense: '' }));
    }
  }, [showFuel, formData.fuelExpense]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.workId) {
      newErrors.workId = t('shifts.errors.workRequired');
    }
    if (!formData.startDate) {
      newErrors.startDate = t('shifts.errors.dateRequired');
    }
    if (!formData.startTime) {
      newErrors.startTime = t('shifts.errors.startTimeRequired');
    }
    if (!formData.endTime) {
      newErrors.endTime = t('shifts.errors.endTimeRequired');
    } else if (formData.startTime && formData.startTime === formData.endTime) {
      newErrors.endTime = t('forms.shift.validation.sameAsStart');
    }
    if (!formData.baseEarnings || toNumber(formData.baseEarnings) <= 0) {
      newErrors.baseEarnings = t('shifts.errors.earningsRequired');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      const dataToSubmit = {
        ...formData,
        baseEarnings: toNumber(formData.baseEarnings),
        tips: toNumber(formData.tips),
        orderCount: parseInt(formData.orderCount, 10) || 0,
        kilometers: toNumber(formData.kilometers),
        fuelExpense: showFuel ? toNumber(formData.fuelExpense) : 0
      };
      onSubmit(dataToSubmit);
    }
  };

  const handleInputChange = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }

    if (field === 'workId') {
      onWorkChange?.(value);
    }
  }, [errors, onWorkChange]);

  // Footer summary: time worked and what the shift made (base + tips − fuel)
  useEffect(() => {
    if (!onSummaryChange) return;
    const { startTime, endTime } = formData;
    if (!formData.workId || !startTime || !endTime || startTime === endTime) { onSummaryChange(null); return; }
    const num = (v) => parseFloat(String(v).replace(',', '.')) || 0;
    onSummaryChange({
      paidMinutes: Math.round(calculateShiftHours(startTime, endTime) * 60),
      breakMinutes: 0,
      earnings: num(formData.baseEarnings) + num(formData.tips) - (showFuel ? num(formData.fuelExpense) : 0),
      exact: true,
    });
  }, [formData, showFuel, onSummaryChange]);

  // Archived jobs are hidden from the picker, except the one this shift already uses
  const selectableWorks = works.filter(w => w.active !== false || w.id === formData.workId || w.id === shift?.workId);
  const hasDetails = Boolean(shift && (shift.orderCount || shift.kilometers || shift.fuelExpense));

  return (
    <BaseForm
      id={id}
      onSubmit={handleSubmit}
      isMobile={isMobile}
    >
      {/* Job */}
      <FormSection>
        <SectionLabel>{t('forms.fields.job')}</SectionLabel>
        <JobPicker
          works={selectableWorks}
          value={formData.workId}
          onChange={(v) => handleInputChange('workId', v)}
          error={errors.workId}
          isMobile={isMobile}
          ariaLabel={t('forms.fields.job')}
        />
        <FormError error={errors.workId} />
      </FormSection>

      {/* Date */}
      <FormSection>
        <SectionLabel>{t('forms.fields.date')}</SectionLabel>
        <DateChipsField
          value={formData.startDate}
          onChange={(v) => handleInputChange('startDate', v)}
          error={errors.startDate}
          isMobile={isMobile}
          ariaLabel={t('forms.fields.date')}
          inputLabel={t('shifts.date')}
        />
        <FormError error={errors.startDate} />
      </FormSection>

      {/* Times */}
      <FormSection>
        <TimeRangeField
          idPrefix={id || 'delivery-shift'}
          start={formData.startTime}
          end={formData.endTime}
          onStartChange={(v) => handleInputChange('startTime', v)}
          onEndChange={(v) => handleInputChange('endTime', v)}
          startError={errors.startTime}
          endError={errors.endTime}
        />
        <OverlapNotice
          startDate={formData.startDate}
          startTime={formData.startTime}
          endTime={formData.endTime}
          ignoreId={shift?.id}
        />
      </FormSection>

      {/* What it made: the main figures */}
      <div className="grid grid-cols-2 gap-3">
        <MoneyInput
          id={`${id}-base`}
          label={t('shifts.earningsWithoutTips')}
          value={formData.baseEarnings}
          onChange={(v) => handleInputChange('baseEarnings', v)}
          error={errors.baseEarnings}
          size="lg"
          required
        />
        <MoneyInput
          id={`${id}-tips`}
          label={t('shifts.tips')}
          value={formData.tips}
          onChange={(v) => handleInputChange('tips', v)}
          size="lg"
        />
      </div>

      {/* Orders, km and fuel: for the stats, optional */}
      <Disclosure
        label={t('forms.fields.deliveryDetails')}
        hint={t('forms.fields.deliveryDetailsHint')}
        defaultOpen={hasDetails}
        className="border-t border-gray-100 dark:border-slate-800 pt-1"
      >
        <div className={`grid gap-3 ${showFuel ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <MoneyInput
            id={`${id}-orders`}
            label={t('forms.fields.orders')}
            value={formData.orderCount}
            onChange={(v) => handleInputChange('orderCount', v.replace(/[^0-9]/g, ''))}
            prefix={null}
            inputMode="numeric"
            placeholder="0"
          />
          <MoneyInput
            id={`${id}-km`}
            label="Km"
            value={formData.kilometers}
            onChange={(v) => handleInputChange('kilometers', v)}
            prefix={null}
            placeholder="0.0"
          />
          {showFuel && (
            <MoneyInput
              id={`${id}-fuel`}
              label={t('forms.fields.fuel')}
              value={formData.fuelExpense}
              onChange={(v) => handleInputChange('fuelExpense', v)}
            />
          )}
        </div>
      </Disclosure>

      {/* Notes */}
      <Disclosure
        label={t('shifts.notesOptional')}
        defaultOpen={Boolean(shift?.notes)}
        className="border-t border-gray-100 dark:border-slate-800 pt-1"
      >
        <textarea
          value={formData.notes}
          onChange={(e) => handleInputChange('notes', e.target.value)}
          className={`${getInputClasses(isMobile)} resize-none border-gray-300`}
          style={{ '--tw-ring-color': colors.primary }}
          rows={2}
          placeholder={t('shifts.notesPlaceholder')}
          aria-label={t('shifts.notesOptional')}
        />
      </Disclosure>
    </BaseForm>
  );
};

export default DeliveryShiftForm;
