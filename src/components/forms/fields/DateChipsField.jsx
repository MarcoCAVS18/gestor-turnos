// src/components/forms/fields/DateChipsField.jsx
// Yesterday / Today / Tomorrow as chips (most shifts are one of these), plus
// "Other date" that opens the native date picker.

import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar } from 'lucide-react';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { toLocalDateKey, addDaysToDateKey, createSafeDate } from '../../../utils/time';
import { getLocaleFromI18n } from '../../../utils/locale';
import { getInputClasses } from '../base/BaseForm';
import ChipGroup from './ChipGroup';

const OTHER_DATE = '__other';

const DateChipsField = ({ value, onChange, error, isMobile, ariaLabel, inputLabel }) => {
  const { t, i18n } = useTranslation();
  const colors = useThemeColors();
  const [showInput, setShowInput] = useState(false);
  const inputRef = useRef(null);

  const todayKey = toLocalDateKey();
  const quickDates = [
    { value: addDaysToDateKey(todayKey, -1), label: t('forms.fields.yesterday') },
    { value: todayKey, label: t('forms.fields.today') },
    { value: addDaysToDateKey(todayKey, 1), label: t('forms.fields.tomorrow') },
  ];
  const isQuickDate = quickDates.some((d) => d.value === value);
  const otherLabel = value && !isQuickDate
    ? createSafeDate(value).toLocaleDateString(getLocaleFromI18n(i18n.language), { weekday: 'short', day: 'numeric', month: 'short' })
    : t('forms.fields.pickDate');
  const options = [...quickDates, { value: OTHER_DATE, label: otherLabel, icon: Calendar }];

  const pick = (v) => {
    if (v === OTHER_DATE) {
      setShowInput(true);
      requestAnimationFrame(() => {
        const el = inputRef.current;
        el?.focus();
        try { el?.showPicker?.(); } catch { /* not supported */ }
      });
      return;
    }
    setShowInput(false);
    onChange(v);
  };

  return (
    <>
      <ChipGroup
        options={options}
        value={isQuickDate && !showInput ? value : OTHER_DATE}
        onChange={pick}
        ariaLabel={ariaLabel}
      />
      <input
        ref={inputRef}
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${getInputClasses(isMobile, error)} mt-2 ${showInput ? '' : 'sr-only'}`}
        style={{ '--tw-ring-color': colors.primary }}
        aria-label={inputLabel || ariaLabel}
        tabIndex={showInput ? 0 : -1}
        required
      />
    </>
  );
};

export default DateChipsField;
