// src/components/admin/WeeklyBars/index.jsx
// Compact bar chart of a weekly series ([{ week: 'YYYY-MM-DD', count }]).
// Plain divs: readable in both themes and light enough for many on one page.

import { useThemeColors } from '../../../hooks/useThemeColors';

const WeeklyBars = ({ series = [], height = 96 }) => {
  const { primary } = useThemeColors();
  const max = Math.max(1, ...series.map((w) => w.count));

  return (
    <div>
      <div className="flex items-end gap-1" style={{ height }}>
        {series.map((w, i) => (
          <div key={w.week} className="group relative flex h-full flex-1 flex-col justify-end" title={`${w.week}: ${w.count}`}>
            <span className="mb-0.5 text-center text-[10px] tabular-nums text-slate-500 opacity-0 transition-opacity group-hover:opacity-100 dark:text-slate-400">
              {w.count}
            </span>
            <div
              className="w-full rounded-t"
              style={{
                height: `${Math.max(w.count ? 4 : 1, (w.count / max) * (height - 16))}px`,
                backgroundColor: w.count ? primary : undefined,
                opacity: i === series.length - 1 ? 0.55 : 1, // current week is still in progress
              }}
            >
              {!w.count && <div className="h-px w-full bg-slate-200 dark:bg-slate-600" />}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] tabular-nums text-slate-400">
        <span>{series[0]?.week.slice(5)}</span>
        <span>{series[series.length - 1]?.week.slice(5)}</span>
      </div>
    </div>
  );
};

export default WeeklyBars;
