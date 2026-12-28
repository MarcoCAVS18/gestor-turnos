// src/components/australia88/SecondVisaRuleField/index.jsx
// Which rule the 2nd-visa goal follows. From 1 March 2027 a second Working
// Holiday visa needs 120 days of specified work; whoever finishes 88 days and
// lodges by 28 Feb 2027 is still assessed under the old rule. While that
// transition is open the user picks; afterwards it is a one-line note.

import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Info, ArrowRight } from 'lucide-react';
import { useApp } from '../../../contexts/AppContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import {
  SECOND_VISA_RULES,
  SECOND_VISA_DAYS,
  SECOND_VISA_DAYS_LEGACY,
  isSecondVisaTransitionOpen,
} from '../../../services/australia88Service';
import { WHM_RULES_POST_SLUG } from '../../../utils/blog';
import { useBlogLink } from '../../../hooks/useBlogLink';
import logger from '../../../utils/logger';

const SecondVisaRuleField = ({ className = '' }) => {
  const { t } = useTranslation();
  const blogLink = useBlogLink();
  const colors = useThemeColors();
  const { australia88SecondVisaRule, savePreferences } = useApp();
  const transitionOpen = isSecondVisaTransitionOpen();
  const rule = australia88SecondVisaRule || SECOND_VISA_RULES.NEW;
  const guide = blogLink(WHM_RULES_POST_SLUG);

  const choose = (value) => {
    if (value === rule) return;
    savePreferences({ australia88SecondVisaRule: value }).catch((err) =>
      logger.error('Error saving second visa rule:', err)
    );
  };

  const options = [
    { value: SECOND_VISA_RULES.NEW, days: SECOND_VISA_DAYS, title: t('australia88.rule.newTitle'), desc: t('australia88.rule.newDesc') },
    { value: SECOND_VISA_RULES.TRANSITIONAL, days: SECOND_VISA_DAYS_LEGACY, title: t('australia88.rule.legacyTitle'), desc: t('australia88.rule.legacyDesc') },
  ];

  const guideLink = (
    <Link to={guide} className="inline-flex items-center gap-1 font-semibold" style={{ color: colors.primaryText }}>
      {t('australia88.rule.readGuide')}
      <ArrowRight size={12} />
    </Link>
  );

  if (!transitionOpen) {
    return (
      <p className={`flex items-start gap-2 text-xs text-gray-500 dark:text-gray-400 ${className}`}>
        <Info size={14} className="mt-0.5 flex-shrink-0" />
        <span>{t('australia88.rule.closedNote', { days: SECOND_VISA_DAYS })} {guideLink}</span>
      </p>
    );
  }

  return (
    <div className={className}>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2">
        {t('australia88.rule.label')}
      </p>
      <div role="radiogroup" aria-label={t('australia88.rule.label')} className="space-y-2">
        {options.map((opt) => {
          const selected = opt.value === rule;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => choose(opt.value)}
              className={`w-full flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                selected ? '' : 'border-gray-200 dark:border-slate-700 hover:border-gray-300'
              }`}
              style={selected ? { borderColor: colors.primary, backgroundColor: `${colors.primary}0D` } : undefined}
            >
              <span
                className="w-11 h-11 rounded-xl flex flex-col items-center justify-center flex-shrink-0 leading-none"
                style={{ backgroundColor: selected ? colors.primaryStrong : `${colors.primary}14`, color: selected ? '#fff' : colors.primaryText }}
              >
                <span className="text-base font-bold tabular-nums">{opt.days}</span>
                <span className="text-[9px] font-medium uppercase">{t('australia88.daysUnit')}</span>
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-gray-800 dark:text-gray-100">{opt.title}</span>
                <span className={`block text-xs dark:text-gray-400 ${selected ? 'text-gray-600' : 'text-gray-500'}`}>{opt.desc}</span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{guideLink}</p>
    </div>
  );
};

export default SecondVisaRuleField;
