// src/components/dashboard/GettingStartedCard/index.jsx
// First steps checklist at the top of the dashboard: add a job, log a shift.
// Gone for good once both are done. A country step leads when it is unknown,
// and a visa step joins in Australia when an eligible job lacks the postcode
// or industry for the specified-work check.
// Existing users with jobs and shifts but no country see it for the country
// alone, and can close it (their country may have no holiday data).

import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Timer, MapPin, Globe2, Check, ArrowRight, Rocket, X } from 'lucide-react';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useBlogLink } from '../../../hooks/useBlogLink';
import { useSpecifiedWorkIssues } from '../../../hooks/useSpecifiedWorkIssues';
import { isAustralianVisaCountry } from '../../../services/visaProfile';
import { useApp } from '../../../contexts/AppContext';
import Card from '../../ui/Card';

const Step = ({ number, icon: Icon, title, desc, done, disabled, onClick, colors }) => {
  const { t } = useTranslation();
  const interactive = !done && !disabled;
  const Tag = interactive ? 'button' : 'div';

  return (
    <Tag
      type={interactive ? 'button' : undefined}
      onClick={interactive ? onClick : undefined}
      className={`w-full flex items-center gap-3 text-left p-3 rounded-xl border transition-colors ${
        interactive ? 'hover:bg-gray-50 dark:hover:bg-slate-700/50 group' : ''
      } ${disabled ? 'opacity-50' : ''}`}
      style={{ borderColor: interactive ? colors.transparent50 : colors.transparent20 }}
    >
      <span
        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 text-white ${done ? 'bg-green-500' : ''} ${disabled ? 'bg-gray-300 dark:bg-slate-600' : ''}`}
        style={!done && !disabled ? { backgroundColor: colors.primaryStrong } : undefined}
      >
        {done ? <Check size={14} /> : number}
      </span>
      <Icon size={18} className="flex-shrink-0" style={{ color: done ? '#10B981' : colors.primary }} />
      <span className="flex-1 min-w-0">
        <span className={`block text-sm font-medium ${done ? 'text-gray-500 dark:text-gray-400 line-through' : 'text-gray-900 dark:text-gray-100'}`}>
          {title}
        </span>
        {!done && <span className="block text-xs text-gray-500 dark:text-gray-400">{desc}</span>}
        {done && <span className="sr-only">{t('dashboard.gettingStarted.done')}</span>}
      </span>
      {interactive && (
        <ArrowRight size={16} className="flex-shrink-0 group-hover:translate-x-1 transition-transform" style={{ color: colors.primary }} />
      )}
    </Tag>
  );
};

const COUNTRY_DISMISSED_KEY = 'orary_country_prompt_dismissed';

const GettingStartedCard = memo(({ hasWorks, hasShifts, onNewWork, onNewShift, className = '' }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const navigate = useNavigate();
  const blogLink = useBlogLink();
  const { holidayCountry } = useApp();
  const { missingData } = useSpecifiedWorkIssues();

  const [countryDismissed, setCountryDismissed] = useState(() => {
    try { return localStorage.getItem(COUNTRY_DISMISSED_KEY) === '1'; } catch { return false; }
  });

  const onlyCountryLeft = hasWorks && hasShifts;
  if (onlyCountryLeft && (holidayCountry || countryDismissed)) return null;

  const dismissCountry = () => {
    setCountryDismissed(true);
    try { localStorage.setItem(COUNTRY_DISMISSED_KEY, '1'); } catch { /* private mode */ }
  };

  // Country first: without it there are no holidays and no visa tools
  const steps = [
    !holidayCountry && {
      key: 'country', icon: Globe2, title: 'country', desc: 'countryDesc',
      onClick: () => navigate('/settings#country'),
    },
    { key: 'work', icon: Briefcase, title: 'work', desc: 'workDesc', done: hasWorks, onClick: onNewWork },
    { key: 'shift', icon: Timer, title: 'shift', desc: 'shiftDesc', done: hasShifts, disabled: !hasWorks, onClick: onNewShift },
    isAustralianVisaCountry(holidayCountry) && missingData.length > 0 && {
      key: 'visa', icon: MapPin, title: 'visa', desc: 'visaDesc', onClick: () => navigate('/works'),
    },
  ].filter(Boolean);

  return (
    <Card className={className}>
      <div className="flex items-center mb-1">
        <Rocket size={20} style={{ color: colors.primary }} className="mr-2" />
        <h3 className="text-lg font-semibold dark:text-white">{t('dashboard.gettingStarted.title')}</h3>
        {onlyCountryLeft && (
          <button
            type="button"
            onClick={dismissCountry}
            aria-label={t('dashboard.gettingStarted.dismiss')}
            className="ml-auto p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-700"
          >
            <X size={16} />
          </button>
        )}
      </div>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{t('dashboard.gettingStarted.subtitle')}</p>

      <div className="space-y-2">
        {steps.map(({ key, title, desc, ...step }, index) => (
          <Step
            key={key}
            number={index + 1}
            title={t(`dashboard.gettingStarted.${title}`)}
            desc={t(`dashboard.gettingStarted.${desc}`)}
            colors={colors}
            {...step}
          />
        ))}
      </div>

      <p className="text-xs text-gray-500 dark:text-gray-400 mt-4 text-center">
        {t('dashboard.projection.lostHelp')}{' '}
        <Link to={blogLink()} className="font-medium hover:underline" style={{ color: colors.primaryText }}>
          {t('dashboard.projection.lostHelpLink')}
        </Link>
      </p>
    </Card>
  );
});

GettingStartedCard.displayName = 'GettingStartedCard';
export default GettingStartedCard;
