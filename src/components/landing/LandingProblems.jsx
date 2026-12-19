// src/components/landing/LandingProblems.jsx
// Three everyday problems and what Orary shows for each. The examples are
// built from the app's own pieces (AppPreview, StatTile, ProgressBar), so
// they look like the dashboard and never go stale.

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, FileText, Plane } from 'lucide-react';
import StatTile from '../ui/StatTile';
import ProgressBar from '../ui/ProgressBar';
import LandingSection from './LandingSection';
import AppPreview, { APP_PINK } from './AppPreview';
import { PINK, money, dayMonth, hours } from './landingFormat';

const JOBS = [
  { name: 'Café', amount: 412.5, color: '#6366F1' },
  { name: 'Restaurant', amount: 286, color: APP_PINK },
  { name: 'Uber Eats', amount: 190.25, color: '#10B981' },
];

const Problem = ({ title, text, preview, footer }) => (
  <article className="flex flex-col">
    {preview}
    <h3 className="mt-5 text-lg font-semibold text-slate-900">{title}</h3>
    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{text}</p>
    {footer}
  </article>
);

const LandingProblems = ({ lang }) => {
  const { t } = useTranslation();
  const total = JOBS.reduce((s, j) => s + j.amount, 0);
  const eta = new Date(Date.now() + 45 * 86400000);

  return (
    <LandingSection id="how" tone="white" title={t('landing.problems.title')} subtitle={t('landing.problems.subtitle')}>
      <div className="grid gap-10 md:grid-cols-3 md:gap-6">
        <Problem
          title={t('landing.problems.jobs.title')}
          text={t('landing.problems.jobs.text')}
          preview={(
            <AppPreview icon={Calendar} title={t('dashboard.thisWeek.title')} aside={t('landing.problems.jobs.example')}>
              <div className="flex gap-2">
                <StatTile className="flex-1" size="sm" label={t('dashboard.thisWeek.earned')} color={APP_PINK}>{money(lang, total)}</StatTile>
                <StatTile className="flex-1" size="sm" label={t('dashboard.thisWeek.hours')}>{hours(lang, 31.5)}</StatTile>
              </div>
              <ul className="space-y-1.5 text-sm">
                {JOBS.map((j) => (
                  <li key={j.name} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: j.color }} />
                    <span className="flex-1 text-gray-600">{j.name}</span>
                    <span className="tabular-nums text-gray-900">{money(lang, j.amount)}</span>
                  </li>
                ))}
              </ul>
            </AppPreview>
          )}
        />

        <Problem
          title={t('landing.problems.payslip.title')}
          text={t('landing.problems.payslip.text')}
          preview={(
            <AppPreview icon={FileText} title="Payslip">
              <div className="flex gap-2">
                <StatTile className="flex-1" size="sm" label={t('landing.problems.payslip.paid')}>{hours(lang, 38)}</StatTile>
                <StatTile className="flex-1" size="sm" label={t('landing.problems.payslip.logged')}>{hours(lang, 41)}</StatTile>
              </div>
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700">
                {t('landing.problems.payslip.missing', { hours: 3 })}
              </p>
            </AppPreview>
          )}
        />

        <Problem
          title={t('landing.problems.visa.title')}
          text={t('landing.problems.visa.text')}
          footer={(
            <Link to="/australia-88" className="mt-2 text-sm font-medium underline underline-offset-4 decoration-1 hover:decoration-2" style={{ color: PINK }}>
              {t('landing.problems.visa.more')}
            </Link>
          )}
          preview={(
            <AppPreview icon={Plane} title={t('landing.problems.visa.cardTitle')}>
              <StatTile size="sm" label={t('landing.problems.visa.cardLabel')} color={APP_PINK}>
                {t('landing.problems.visa.progress', { done: 63, goal: 88 })}
              </StatTile>
              <ProgressBar value={(63 / 88) * 100} color={APP_PINK} />
              <div className="flex justify-between text-xs text-gray-500">
                <span>{t('landing.problems.visa.left', { left: 25 })}</span>
                <span>{t('landing.problems.visa.eta', { date: dayMonth(lang, eta) })}</span>
              </div>
            </AppPreview>
          )}
        />
      </div>
    </LandingSection>
  );
};

export default LandingProblems;
