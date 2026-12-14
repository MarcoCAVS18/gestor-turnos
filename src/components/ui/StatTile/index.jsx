// src/components/ui/StatTile/index.jsx
// One KPI: small uppercase label over a big tabular number, on a soft tile.
// Shared by dashboard and statistics cards so every KPI looks the same.

const SIZES = {
  md: 'text-2xl',
  sm: 'text-lg',
};

const StatTile = ({ label, children, color, hint, size = 'md', className = '' }) => (
  <div className={`min-w-0 rounded-xl px-3 py-2.5 bg-gray-50 dark:bg-white/5 ${className}`}>
    <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400 truncate">{label}</p>
    <p className={`mt-0.5 ${SIZES[size] || SIZES.md} font-bold tabular-nums truncate text-gray-900 dark:text-white`} style={color ? { color } : undefined}>
      {children}
    </p>
    {hint && <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{hint}</p>}
  </div>
);

export default StatTile;
