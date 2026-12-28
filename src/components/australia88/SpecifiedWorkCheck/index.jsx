// src/components/australia88/SpecifiedWorkCheck/index.jsx
// F-3: does this job's postcode + industry count as specified work for the
// user's visa? Uses the Home Affairs tables in data/visas/au/postcodes.
// Without a chosen subclass it shows the result for both 417 and 462 (the
// job form then offers VisaSubclassField right above it).

import { useTranslation } from 'react-i18next';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { useApp } from '../../../contexts/AppContext';
import { INDUSTRY_AREAS, POSTCODES_CHECKED } from '../../../data/visas/au/postcodes';
import { SUBCLASSES } from '../../../data/visas/au/programs';
import { checkSpecifiedWork, parsePostcode } from '../../../services/specifiedWork';

const TONES = {
  ok: { box: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-300', Icon: CheckCircle2 },
  no: { box: 'bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300', Icon: AlertTriangle },
  info: { box: 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300', Icon: Info },
};

/** One line per subclass: counts / doesn't count, with the area or where it would. */
const useResultLine = () => {
  const { t } = useTranslation();
  return (subclass, industry, result) => {
    const allowed = INDUSTRY_AREAS[subclass]?.[industry];
    if (!allowed) return { tone: 'no', text: t('australia88.check.industryNotFor', { subclass }) };
    if (allowed === 'anywhere') return { tone: 'ok', text: t('australia88.check.anywhere', { subclass }) };
    const areaNames = (list) => list.map((a) => t(`australia88.check.areas.${a}`)).join(', ');
    return result.eligible
      ? { tone: 'ok', text: t('australia88.check.counts', { subclass, areas: areaNames(result.areas) }) }
      : { tone: 'no', text: t('australia88.check.notCounts', { subclass, areas: areaNames(allowed) }) };
  };
};

const SpecifiedWorkCheck = ({ postcode, industry, className = '' }) => {
  const { t } = useTranslation();
  const { australia88Subclass } = useApp();
  const describe = useResultLine();

  let lines;
  if (!industry || parsePostcode(postcode) === null) {
    lines = [{ tone: 'info', text: t('australia88.check.incomplete') }];
  } else {
    const subclasses = australia88Subclass ? [australia88Subclass] : SUBCLASSES;
    lines = subclasses.map((subclass) =>
      describe(subclass, industry, checkSpecifiedWork({ postcode, subclass, industry }))
    );
  }

  return (
    <div className={`space-y-1.5 ${className}`} aria-live="polite">
      {lines.map(({ tone, text }) => {
        const { box, Icon } = TONES[tone];
        return (
          <p key={text} className={`flex items-start gap-2 rounded-lg px-3 py-2 text-xs ${box}`}>
            <Icon size={14} className="mt-0.5 flex-shrink-0" />
            <span>{text}</span>
          </p>
        );
      })}
      <p className="text-[11px] text-gray-500 dark:text-gray-500">
        {t('australia88.check.source', { date: POSTCODES_CHECKED })}
      </p>
    </div>
  );
};

export default SpecifiedWorkCheck;
