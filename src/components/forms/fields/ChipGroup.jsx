// src/components/forms/fields/ChipGroup.jsx
// Single-choice chips: every option visible and one tap away, instead of a
// <select> or a picker (better for short lists: jobs, dates, break minutes).
// Behaves as a radio group for keyboards and screen readers.
// `multiple`: value is an array and each chip toggles (checkbox semantics).

import React from 'react';
import { useThemeColors } from '../../../hooks/useThemeColors';

const ChipGroup = ({ options, value, onChange, ariaLabel, className = '', wrap = true, multiple = false }) => {
  const colors = useThemeColors();
  const isSelected = (v) => (multiple ? (value || []).includes(v) : v === value);
  const pick = (v) => {
    if (!multiple) return onChange(v);
    const current = value || [];
    return onChange(current.includes(v) ? current.filter((x) => x !== v) : [...current, v]);
  };

  return (
    <div
      role={multiple ? 'group' : 'radiogroup'}
      aria-label={ariaLabel}
      className={`flex gap-2 ${wrap ? 'flex-wrap' : 'overflow-x-auto no-scrollbar -mx-1 px-1'} ${className}`}
    >
      {options.map((opt) => {
        const selected = isSelected(opt.value);
        const Icon = opt.icon;
        return (
          <button
            key={String(opt.value)}
            type="button"
            role={multiple ? 'checkbox' : 'radio'}
            aria-checked={selected}
            onClick={() => pick(opt.value)}
            className={`inline-flex items-center gap-2 px-3.5 min-h-[40px] rounded-full border text-sm font-medium whitespace-nowrap transition-all active:scale-95 ${
              selected ? 'shadow-sm' : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-200 hover:border-gray-300'
            }`}
            style={selected ? { borderColor: colors.primary, backgroundColor: `${colors.primary}14`, color: colors.primaryText } : undefined}
          >
            {opt.color && <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: opt.color }} />}
            {Icon && <Icon size={15} className="flex-shrink-0" />}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};

export default ChipGroup;
