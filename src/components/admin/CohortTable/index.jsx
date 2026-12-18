// src/components/admin/CohortTable/index.jsx
// Weekly retention: rows = signup week, columns = weeks after signup, cell =
// share of the cohort that logged at least one shift that week.

import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../../../hooks/useThemeColors';

const WEEKS = 8;

const CohortTable = ({ cohorts = [] }) => {
  const { t } = useTranslation();
  const { primary } = useThemeColors();

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] text-xs tabular-nums">
        <thead>
          <tr className="text-[11px] uppercase tracking-wide text-slate-400">
            <th className="pb-2 text-left font-medium">{t('admin.report.cohorts.cohort')}</th>
            <th className="pb-2 text-right font-medium">{t('admin.report.cohorts.size')}</th>
            {Array.from({ length: WEEKS }, (_, i) => (
              <th key={i} className="pb-2 text-center font-medium">{t('admin.report.cohorts.week', { n: i })}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cohorts.map((c) => (
            <tr key={c.cohort}>
              <td className="py-0.5 pr-2 text-slate-600 dark:text-slate-300">{c.cohort}</td>
              <td className="py-0.5 pr-2 text-right font-semibold text-slate-900 dark:text-white">{c.size}</td>
              {Array.from({ length: WEEKS }, (_, i) => {
                const cell = c.retained[i];
                const value = cell && c.size ? cell.pct : null;
                return (
                  <td key={i} className="p-0.5">
                    <div
                      className={`rounded px-1 py-1.5 text-center ${value === null ? 'text-slate-300 dark:text-slate-600' : value >= 50 ? 'font-semibold text-white' : 'text-slate-700 dark:text-slate-200'}`}
                      style={value === null ? undefined : { backgroundColor: `${primary}${Math.round(Math.max(0.08, value / 100) * 255).toString(16).padStart(2, '0')}` }}
                      title={cell ? `${cell.users}/${c.size}` : undefined}
                    >
                      {value === null ? '·' : `${Math.round(value)}%`}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CohortTable;
