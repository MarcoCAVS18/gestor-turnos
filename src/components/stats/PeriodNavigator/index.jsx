// src/components/stats/PeriodNavigator/index.jsx
// The arrows-and-centred-title navigator of the stats pages: Weekly, Monthly
// and Calculations (pay periods). Only the look lives here; each caller says
// what the title is and where the arrows go.
//   - children: optional, rendered over the centre (e.g. an invisible <select>
//     to jump to any period), with `jumpHint` adding the ▾ next to the title.

import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { useThemeColors } from '../../../hooks/useThemeColors';

const PeriodNavigator = ({
  title,
  subtitle,
  onPrevious,
  onNext,
  previousDisabled = false,
  nextDisabled = false,
  previousLabel,
  nextLabel,
  className = 'rounded-xl p-4',
  titleClassName = 'text-xl font-semibold',
  subtitleClassName = 'text-sm text-gray-600 dark:text-slate-400',
  buttonClassName = 'p-2',
  jumpHint = false,
  children,
}) => {
  const colors = useThemeColors();

  const arrow = (isNext) => {
    const disabled = isNext ? nextDisabled : previousDisabled;
    return (
      <button
        type="button"
        onClick={isNext ? onNext : onPrevious}
        aria-label={isNext ? nextLabel : previousLabel}
        disabled={disabled}
        aria-disabled={disabled}
        className={`${buttonClassName} shrink-0 rounded-full transition-colors ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
        style={{ backgroundColor: colors.transparent10, color: colors.primaryText }}
      >
        {isNext ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
      </button>
    );
  };

  return (
    <div className={className}>
      <div className="flex flex-row items-center justify-between gap-3">
        {arrow(false)}
        <div className="relative min-w-0 text-center">
          {children}
          <h2 className={`${titleClassName} flex items-center justify-center gap-1`} aria-hidden={children ? 'true' : undefined}>
            <span className="truncate">{title}</span>
            {jumpHint && <ChevronDown size={18} className="shrink-0 text-gray-400" />}
          </h2>
          {subtitle && (
            <p className={`${subtitleClassName} truncate`} aria-hidden={children ? 'true' : undefined}>{subtitle}</p>
          )}
        </div>
        {arrow(true)}
      </div>
    </div>
  );
};

export default PeriodNavigator;
