// src/components/australia88Page/VisaHero.jsx
// Dark hero of the 88-day page: the promise and the CTAs on the left, a card
// that looks like the app's visa tracker on the right (desktop), and the three
// numbers people come looking for (120, 88, 179) underneath.

import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Plane } from 'lucide-react';
import GetStartedLink from '../ui/GetStartedLink';
import StatTile from '../ui/StatTile';
import ProgressBar from '../ui/ProgressBar';
import VisaDots from '../australia88/VisaDots';
import AppPreview, { APP_PINK } from '../landing/AppPreview';
import { PINK, dayMonth } from '../landing/landingFormat';
import { PUBLIC_GRADIENT } from '../layout/PublicTopBar';
import { SECOND_VISA_DAYS } from '../../services/australia88Service';

const DONE = 87;
const WEEK_DAYS = 5.6;

const scrollToId = (id) => {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
};

const VisaHero = ({ lang, calculatorId }) => {
  const { t } = useTranslation();
  const facts = t('australia88Page.hero.facts', { returnObjects: true });
  const eta = new Date(Date.now() + 52 * 86400000);

  return (
    <header style={{ background: PUBLIC_GRADIENT }} className="relative overflow-hidden px-5 xl:px-10 pt-12 pb-14 sm:pt-16">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 25% 40%, rgba(236,72,153,0.2) 0%, transparent 60%), radial-gradient(ellipse at 80% 30%, rgba(99,102,241,0.2) 0%, transparent 60%)' }}
      />
      <div className="relative max-w-screen-xl mx-auto">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14 lg:items-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-5 tracking-wide uppercase bg-pink-500/20 text-pink-200">
              {t('australia88Page.hero.badge')}
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold text-white leading-tight tracking-tight">{t('australia88Page.hero.title')}</h1>
            <p className="mt-5 text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">{t('australia88Page.hero.subtitle')}</p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <GetStartedLink
                className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: PINK }}
                iconSize={16}
              >
                {t('australia88Page.hero.cta')}
              </GetStartedLink>
              <button
                type="button"
                onClick={() => scrollToId(calculatorId)}
                className="flex items-center justify-center px-6 py-3.5 rounded-2xl text-sm font-semibold text-white border border-white/20 hover:bg-white/10 transition-colors"
              >
                {t('australia88Page.hero.ctaSecondary')}
              </button>
            </div>
          </motion.div>

          <motion.div
            className="hidden lg:block"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <AppPreview icon={Plane} title={t('australia88Page.hero.preview.title')} aside="417">
              <StatTile label={t('australia88Page.hero.preview.label')} color={APP_PINK}>
                {t('australia88Page.hero.preview.progress', { done: DONE, goal: SECOND_VISA_DAYS })}
              </StatTile>
              <ProgressBar value={(DONE / SECOND_VISA_DAYS) * 100} color={APP_PINK} />
              <div className="flex justify-between text-xs text-gray-500">
                <span>{t('australia88Page.hero.preview.left', { left: SECOND_VISA_DAYS - DONE })}</span>
                <span>{t('australia88Page.hero.preview.eta', { date: dayMonth(lang, eta) })}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2.5">
                <span className="text-sm text-gray-600">{t('australia88Page.hero.preview.week')}</span>
                <span className="flex items-center gap-2">
                  <VisaDots days={WEEK_DAYS} color={APP_PINK} />
                  <span className="text-sm font-semibold tabular-nums text-gray-900">+{WEEK_DAYS}</span>
                </span>
              </div>
            </AppPreview>
          </motion.div>
        </div>

        {Array.isArray(facts) && (
          <ul className="mt-12 grid gap-3 sm:grid-cols-3">
            {facts.map(([value, label]) => (
              <li key={value} className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
                <p className="text-3xl font-bold text-white tabular-nums">{value}</p>
                <p className="mt-1 text-sm text-slate-300 leading-snug">{label}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  );
};

export default VisaHero;
