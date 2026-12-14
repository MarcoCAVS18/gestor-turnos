// src/components/australia88/SpecifiedWorkWarning/index.jsx
// F-3 on the visa stats page: warns about eligible jobs whose postcode and
// industry don't count as specified work, and nudges to fill them in when
// missing. Renders nothing when every eligible job checks out.

import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { AlertTriangle, MapPin } from 'lucide-react';
import { useSpecifiedWorkIssues } from '../../../hooks/useSpecifiedWorkIssues';

const names = (list) => list.map((w) => w.name).join(', ');

const SpecifiedWorkWarning = () => {
  const { t } = useTranslation();
  const { notCounting, missingData } = useSpecifiedWorkIssues();
  if (!notCounting.length && !missingData.length) return null;

  return (
    <div className="space-y-2">
      {notCounting.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-4">
          <AlertTriangle size={18} className="flex-shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div className="min-w-0 text-sm text-amber-800 dark:text-amber-200">
            <p className="font-semibold">{t('australia88.check.warningTitle', { count: notCounting.length })}</p>
            <p className="mt-0.5">{t('australia88.check.warningText', { jobs: names(notCounting) })}</p>
            <Link to="/works" className="inline-block mt-2 font-semibold underline">{t('australia88.check.reviewJobs')}</Link>
          </div>
        </div>
      )}
      {missingData.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
          <MapPin size={18} className="flex-shrink-0 mt-0.5 text-slate-400" />
          <div className="min-w-0 text-sm text-slate-600 dark:text-slate-300">
            <p>{t('australia88.check.missingText', { count: missingData.length, jobs: names(missingData) })}</p>
            <Link to="/works" className="inline-block mt-1 text-xs font-semibold underline">{t('australia88.check.reviewJobs')}</Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default SpecifiedWorkWarning;
