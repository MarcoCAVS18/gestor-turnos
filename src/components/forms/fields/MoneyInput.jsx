// src/components/forms/fields/MoneyInput.jsx
// Amount field with the user's currency symbol in front and the unit after ("$ 30.13 /h"),
// decimal keypad on phones. size="lg" for the main figure of a form.
// prefix={null} and inputMode="numeric" make it a plain count field (orders, km).

import React from 'react';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { getCurrencySymbol } from '../../../utils/currency';

const MoneyInput = ({ id, label, value, onChange, prefix = getCurrencySymbol(), suffix, error, size = 'md', placeholder = '0.00', required = false, inputMode = 'decimal' }) => {
  const colors = useThemeColors();
  const lg = size === 'lg';

  return (
    <div className="min-w-0">
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{label}</label>
      )}
      <div
        className={`flex items-baseline gap-1 rounded-xl border bg-white dark:bg-slate-800 transition-shadow focus-within:ring-2 ${
          lg ? 'px-4 py-3' : 'px-3 py-2'
        } ${error ? 'border-red-400' : 'border-gray-200 dark:border-slate-700'}`}
        style={{ '--tw-ring-color': colors.primary }}
      >
        {prefix && <span className={`text-gray-500 ${lg ? 'text-xl' : 'text-sm'}`}>{prefix}</span>}
        <input
          id={id}
          type="text"
          inputMode={inputMode}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          aria-invalid={Boolean(error)}
          className={`field-bare flex-1 min-w-0 bg-transparent border-0 p-0 shadow-none focus:ring-0 outline-none tabular-nums text-gray-900 dark:text-gray-100 ${
            lg ? 'text-2xl font-semibold' : 'text-base font-medium'
          }`}
        />
        {suffix && <span className={`text-gray-500 ${lg ? 'text-base' : 'text-xs'}`}>{suffix}</span>}
      </div>
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
};

export default MoneyInput;
