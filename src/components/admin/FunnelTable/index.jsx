// src/components/admin/FunnelTable/index.jsx
// Activation funnel: each step with its share of signups and of the step before.

import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../../../hooks/useThemeColors';

const FunnelTable = ({ funnel = [] }) => {
  const { t } = useTranslation();
  const { primary } = useThemeColors();

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-[11px] uppercase tracking-wide text-slate-400">
          <th className="pb-2 font-medium">{t('admin.report.funnel.step')}</th>
          <th className="pb-2 text-right font-medium">{t('admin.report.funnel.users')}</th>
          <th className="hidden pb-2 pl-4 font-medium sm:table-cell">{t('admin.report.funnel.ofSignups')}</th>
          <th className="pb-2 text-right font-medium">{t('admin.report.funnel.ofPrevious')}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
        {funnel.map((f) => (
          <tr key={f.step}>
            <td className="py-2 pr-2 text-slate-700 dark:text-slate-200">{t(`admin.report.funnel.steps.${f.step}`)}</td>
            <td className="py-2 text-right font-semibold tabular-nums text-slate-900 dark:text-white">{f.count}</td>
            <td className="hidden w-2/5 py-2 pl-4 sm:table-cell">
              <div className="flex items-center gap-2">
                <div className="h-2 flex-1 rounded bg-slate-100 dark:bg-slate-700">
                  <div className="h-2 rounded" style={{ width: `${f.pctOfSignups || 0}%`, backgroundColor: primary }} />
                </div>
                <span className="w-12 text-right text-xs tabular-nums text-slate-500">{f.pctOfSignups ?? '—'}%</span>
              </div>
            </td>
            <td className="py-2 text-right text-xs tabular-nums text-slate-500">{f.pctOfPrevious === null ? '' : `${f.pctOfPrevious}%`}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default FunnelTable;
