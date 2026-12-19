// src/pages/legal/LegalPageShell.jsx
// Shared chrome for the public legal pages (Terms, Privacy).
// Matches the FAQ / Australia-88 aesthetic — dark gradient hero, badge pill,
// sticky top bar, floating content card with a sticky index beside it on
// desktop (full screen width) — while keeping dark-mode support in
// the body so the pages stay legible when opened from in-app Settings.

import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import PublicTopBar, { PUBLIC_GRADIENT as GRADIENT } from '../../components/layout/PublicTopBar';
import TocLayout from '../../components/layout/TocLayout';

const FOOTER_LINKS = [
  { to: '/faq',          key: 'faq' },
  { to: '/australia-88', key: 'visa88' },
  { to: '/terms',        key: 'terms' },
  { to: '/privacy',      key: 'privacy' },
];

// lastUpdated is an ISO date (YYYY-MM-DD) from buildInfo; shown in the reader's language
const formatLegalDate = (iso, lng) => {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString(lng, { day: 'numeric', month: 'long', year: 'numeric' });
};

const LegalPageShell = ({ seo, badge, title, lastUpdated, currentPath, toc = [], children }) => {
  const { t, i18n } = useTranslation();
  const lng = i18n.resolvedLanguage || i18n.language || 'en';
  const { currentUser } = useAuth();
  const backTo = currentUser ? '/settings' : '/';
  const backLabel = currentUser ? t('common.backToSettings') : t('common.back');

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-poppins">
      <Helmet>
        <html lang={lng} />
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <link rel="canonical" href={seo.canonical} />
      </Helmet>

      <PublicTopBar>
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors"
        >
          <ArrowLeft size={14} />
          {backLabel}
        </Link>
      </PublicTopBar>

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <div style={{ background: GRADIENT }} className="px-5 xl:px-10 pt-12 pb-28 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 28% 40%, rgba(236,72,153,0.18) 0%, transparent 60%), radial-gradient(ellipse at 78% 30%, rgba(99,102,241,0.18) 0%, transparent 60%)',
          }}
        />
        <div className="max-w-screen-xl mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <span
              className="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-4 tracking-wide uppercase"
              style={{ backgroundColor: badge.bg, color: badge.text }}
            >
              {badge.label}
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">{title}</h1>
            <p className="text-slate-400 text-sm mt-3">{t('legal.lastUpdated', { date: formatLegalDate(lastUpdated, lng) })}</p>
          </motion.div>
        </div>
      </div>

      {/* ── Content card (overlaps hero) ─────────────────────────────────── */}
      <div className="px-5 xl:px-10 max-w-screen-xl mx-auto">
        <TocLayout toc={toc} title={t('legal.onThisPage')} asideClassName="lg:-mt-20">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="-mt-20 relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-9"
          >
            {!lng.startsWith('en') && (
              <p className="mb-6 text-sm text-slate-500 dark:text-slate-400 border-l-2 border-slate-200 dark:border-slate-700 pl-3">
                {t('legal.translationNote')}
              </p>
            )}
            <div className="prose prose-lg text-gray-700 dark:text-gray-300 dark:prose-invert max-w-none">
              {children}
            </div>
          </motion.div>
        </TocLayout>

        {/* ── Footer links ───────────────────────────────────────────────── */}
        <div className="mt-8 mb-12 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-400 dark:text-slate-600">
          {FOOTER_LINKS.filter((l) => l.to !== currentPath).map((l) => (
            <Link key={l.to} to={l.to} className="hover:text-pink-500 transition-colors">
              {t(`legal.footer.${l.key}`)}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LegalPageShell;
