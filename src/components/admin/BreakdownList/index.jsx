// src/components/admin/BreakdownList/index.jsx
// Ranked breakdown ([{ key, count, pct }]) with a proportional bar per row.

import { useThemeColors } from '../../../hooks/useThemeColors';

const BreakdownList = ({ items = [], labelFor = (k) => k, limit = 8, emptyLabel = '—' }) => {
  const { primary } = useThemeColors();
  if (!items.length) return <p className="text-sm text-slate-400">{emptyLabel}</p>;
  const max = Math.max(...items.map((i) => i.count));

  return (
    <ul className="space-y-1.5">
      {items.slice(0, limit).map((it) => (
        <li key={it.key} className="text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <span className="truncate text-slate-700 dark:text-slate-200">{labelFor(it.key)}</span>
            <span className="shrink-0 tabular-nums text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-900 dark:text-white">{it.count}</span>
              {it.pct !== null && it.pct !== undefined && <span className="ml-1.5 text-xs">{it.pct}%</span>}
            </span>
          </div>
          <div className="mt-1 h-1 rounded-full bg-slate-100 dark:bg-slate-700">
            <div className="h-1 rounded-full" style={{ width: `${(it.count / max) * 100}%`, backgroundColor: primary }} />
          </div>
        </li>
      ))}
      {items.length > limit && (
        <li className="pt-1 text-xs text-slate-400">+{items.length - limit}</li>
      )}
    </ul>
  );
};

export default BreakdownList;
