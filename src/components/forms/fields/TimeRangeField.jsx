// src/components/forms/fields/TimeRangeField.jsx
// Start → end times as two large fields side by side, with the duration and
// a "+1 day" mark for overnight shifts. Native time inputs underneath: the
// OS picker on phones, typing on desktop, and screen-reader friendly.

import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { calculateShiftHours } from '../../../utils/time';

// The box is a div, not a <label> around the input: a wrapping label sends
// every click back to the input, and Chrome then jumps from the minutes
// segment back to the hours (Safari opens and closes the picker). Clicks on
// the label or padding focus the input and open the picker, so an empty
// field (which iOS draws with almost no height) is still easy to tap.
const TimeBox = ({ id, label, value, onChange, error }) => {
  const colors = useThemeColors();
  const inputRef = useRef(null);
  const focusInput = (e) => {
    const input = inputRef.current;
    if (!input || e.target === input) return;
    e.preventDefault();
    input.focus();
    try { input.showPicker?.(); } catch { /* not allowed here: focus is enough */ }
  };

  return (
    <div
      onClick={focusInput}
      className={`flex-1 min-w-0 rounded-2xl border px-3 py-2 bg-white dark:bg-slate-800 transition-shadow focus-within:ring-2 cursor-text ${
        error ? 'border-red-400' : 'border-gray-200 dark:border-slate-700'
      }`}
      style={{ '--tw-ring-color': colors.primary }}
    >
      <label htmlFor={id} className="block text-[11px] font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</label>
      <input
        ref={inputRef}
        id={id}
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field-bare block w-full min-h-[2.25rem] bg-transparent border-0 p-0 shadow-none focus:ring-0 text-2xl font-semibold tabular-nums text-gray-900 dark:text-gray-100 outline-none"
        aria-invalid={Boolean(error)}
        required
      />
    </div>
  );
};

const TimeRangeField = ({ idPrefix, start, end, onStartChange, onEndChange, startError, endError }) => {
  const { t } = useTranslation();
  const hours = start && end && start !== end ? calculateShiftHours(start, end) : null;
  const overnight = Boolean(start && end && end < start);

  return (
    <div>
      <div className="flex items-center gap-2">
        <TimeBox id={`${idPrefix}-start`} label={t('forms.shift.startTime')} value={start} onChange={onStartChange} error={startError} />
        <ArrowRight size={18} className="text-gray-400 flex-shrink-0" aria-hidden="true" />
        <TimeBox id={`${idPrefix}-end`} label={t('forms.shift.endTime')} value={end} onChange={onEndChange} error={endError} />
      </div>
      {(hours !== null || startError || endError) && (
        <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
          {hours !== null && <span>{t('forms.fields.duration', { hours: hours.toFixed(hours % 1 ? 1 : 0) })}</span>}
          {overnight && (
            <span className="px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300 font-medium">
              {t('forms.fields.nextDay')}
            </span>
          )}
          {(startError || endError) && <span className="text-red-600 dark:text-red-400">{startError || endError}</span>}
        </p>
      )}
    </div>
  );
};

export default TimeRangeField;
