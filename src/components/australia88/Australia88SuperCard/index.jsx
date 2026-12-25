// src/components/australia88/Australia88SuperCard/index.jsx
// Visa page: the super the user's payslips show, by employer, and roughly what
// the DASP gives back when they leave Australia (65% withheld on working
// holiday contributions). Links to the how-to post and the ATO.
//
// One figure at a time (RotatingSlides): side by side, the amounts and their
// captions didn't fit on a phone or in the half-width column on desktop.

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PiggyBank, ExternalLink, ChevronRight } from 'lucide-react';
import Card from '../../ui/Card';
import RotatingSlides from '../../ui/RotatingSlides';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { usePayslipsData } from '../../../hooks/usePayslipsData';
import { useBlogLink } from '../../../hooks/useBlogLink';
import { getSuperSummary, ATO_DASP_URL, DASP_WHM_TAX } from '../../../services/payslipSuper';
import { DASP_POST_SLUG } from '../../../utils/blog';

const BIG = 'text-3xl sm:text-4xl font-bold tabular-nums leading-tight break-words';
const CAPTION = 'text-sm text-gray-500 dark:text-gray-400 mt-1';

const Australia88SuperCard = () => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { completePayslips, formatMoney, loaded } = usePayslipsData();
  const blogLink = useBlogLink();
  const k = (key, opts) => t(`australia88.super.${key}`, opts);
  if (!loaded) return null;

  const summary = getSuperSummary(completePayslips);
  const hasSuper = summary.total > 0;

  const slides = [];
  if (hasSuper) {
    slides.push({
      key: 'total',
      label: k('slides.total'),
      content: (
        <>
          <p className={`${BIG} text-gray-900 dark:text-white`}>{formatMoney(summary.total)}</p>
          <p className={CAPTION}>{k('saved', { count: summary.payslipsWithSuper })}</p>
        </>
      ),
    });
    slides.push({
      key: 'back',
      label: k('slides.back'),
      content: (
        <>
          <p className={BIG} style={{ color: colors.primaryText }}>≈ {formatMoney(summary.daspNet)}</p>
          <p className={CAPTION}>{k('back', { tax: Math.round(DASP_WHM_TAX * 100) })}</p>
        </>
      ),
    });
    if (summary.employers.length > 1) {
      slides.push({
        key: 'employers',
        label: k('slides.employers'),
        content: (
          <ul className="space-y-1.5 text-sm">
            {summary.employers.slice(0, 3).map(({ employer, amount }) => (
              <li key={employer || '-'} className="flex justify-between gap-3">
                <span className="truncate text-gray-600 dark:text-gray-300">{employer || k('noEmployer')}</span>
                <span className="tabular-nums font-semibold text-gray-900 dark:text-gray-100">{formatMoney(amount)}</span>
              </li>
            ))}
          </ul>
        ),
      });
    }
    if (summary.payslipsWithout > 0) {
      slides.push({
        key: 'without',
        label: k('slides.without'),
        content: (
          <>
            <p className={`${BIG} text-gray-900 dark:text-white`}>{summary.payslipsWithout}</p>
            <p className={CAPTION}>{k('without', { count: summary.payslipsWithout })}</p>
          </>
        ),
      });
    }
    slides.push({
      key: 'note',
      label: k('slides.note'),
      content: <p className="text-sm text-gray-600 dark:text-gray-300">{k('note')}</p>,
    });
  }

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: colors.transparent10 }}>
          <PiggyBank size={18} style={{ color: colors.primary }} aria-hidden="true" />
        </span>
        <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">{k('title')}</h2>
      </div>

      {hasSuper ? (
        <RotatingSlides slides={slides} color={colors.primary} />
      ) : (
        <>
          <Link to="/statistics/payslips" className="inline-flex items-center gap-1 text-sm font-medium hover:underline" style={{ color: colors.primaryText }}>
            {k('empty')}
            <ChevronRight size={15} aria-hidden="true" />
          </Link>
          <p className="text-xs text-gray-500 dark:text-gray-400">{k('note')}</p>
        </>
      )}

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
