// src/components/ui/SegmentedControl/index.jsx
// A few mutually exclusive views of the same content (period, sort order).
// Equal-width segments fill the row on mobile so nothing gets cut off;
// `fit` shrinks it to its content from sm up.

import { useThemeColors } from '../../../hooks/useThemeColors';

const SegmentedControl = ({ options, value, onChange, ariaLabel, fit = false, size = 'md', className = '' }) => {
  const colors = useThemeColors();
  const pad = size === 'sm' ? 'min-h-[32px] px-2 text-xs' : 'min-h-[38px] px-3 text-sm';

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`flex p-1 gap-1 rounded-xl bg-gray-100 dark:bg-slate-800 ${fit ? 'w-full sm:w-fit' : 'w-full'} ${className}`}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className={`flex-1 ${fit ? 'sm:flex-none' : ''} ${pad} rounded-lg font-medium whitespace-nowrap transition-all ${
              selected
                ? 'bg-white dark:bg-slate-700 shadow-sm'
                : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200'
            }`}
            style={selected ? { color: colors.primaryText } : undefined}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};

export default SegmentedControl;
