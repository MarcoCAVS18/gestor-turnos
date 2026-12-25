// src/components/australia88/Australia88SuperCard/index.jsx
// Visa page: the super the user's payslips show, by employer, and roughly what
// the DASP gives back when they leave Australia (65% withheld on working
// holiday contributions). Links to the how-to post and the ATO.

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PiggyBank, ExternalLink, ChevronRight } from 'lucide-react';
import Card from '../../ui/Card';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { usePayslipsData } from '../../../hooks/usePayslipsData';
import { useBlogLink } from '../../../hooks/useBlogLink';
import { getSuperSummary, ATO_DASP_URL, DASP_WHM_TAX } from '../../../services/payslipSuper';
import { DASP_POST_SLUG } from '../../../utils/blog';

const Australia88SuperCard = () => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { completePayslips, formatMoney, loaded } = usePayslipsData();
  const blogLink = useBlogLink();
  const k = (key, opts) => t(`australia88.super.${key}`, opts);
  if (!loaded) return null;

  const summary = getSuperSummary(completePayslips);
  const hasSuper = summary.total > 0;

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: colors.transparent10 }}>
          <PiggyBank size={18} style={{ color: colors.primary }} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">{k('title')}</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">{k('text')}</p>
        </div>
      </div>

      {hasSuper ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-3xl font-bold tabular-nums text-gray-900 dark:text-white">{formatMoney(summary.total)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{k('saved', { count: summary.payslipsWithSuper })}</p>
            </div>
            <div className="border-l border-gray-200 dark:border-slate-700 pl-3">
              <p className="text-3xl font-bold tabular-nums" style={{ color: colors.primaryText }}>≈ {formatMoney(summary.daspNet)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{k('back', { tax: Math.round(DASP_WHM_TAX * 100) })}</p>
            </div>
          </div>

          {summary.employers.length > 1 && (
            <ul className="space-y-1 text-sm">
              {summary.employers.slice(0, 4).map(({ employer, amount }) => (
                <li key={employer || '-'} className="flex justify-between gap-3">
                  <span className="truncate text-gray-600 dark:text-gray-300">{employer || k('noEmployer')}</span>
                  <span className="tabular-nums font-medium text-gray-900 dark:text-gray-100">{formatMoney(amount)}</span>
                </li>
              ))}
            </ul>
          )}

          {summary.payslipsWithout > 0 && (
            <p className="text-xs text-gray-500 dark:text-gray-400">{k('without', { count: summary.payslipsWithout })}</p>
          )}
        </>
      ) : (
        <Link to="/statistics/payslips" className="inline-flex items-center gap-1 text-sm font-medium hover:underline" style={{ color: colors.primaryText }}>
          {k('empty')}
          <ChevronRight size={15} aria-hidden="true" />
        </Link>
      )}

      <p className="text-xs text-gray-500 dark:text-gray-400">{k('note')}</p>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
        <Link to={blogLink(DASP_POST_SLUG)} className="inline-flex items-center gap-1 hover:underline" style={{ color: colors.primaryText }}>
          {k('howTo')}
          <ChevronRight size={15} aria-hidden="true" />
        </Link>
        <a href={ATO_DASP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline" style={{ color: colors.primaryText }}>
          {k('ato')}
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      </div>
    </Card>
  );
};

export default Australia88SuperCard;
