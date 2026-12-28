// src/pages/FAQ.jsx
// Public SEO page: frequently asked questions, grouped (getting started; pay,
// tax and payslips; using the app; Working Holiday in Australia). Same layout
// as the 88-day and legal pages: full width, sticky index on desktop.
// Text: src/locales/<lang>/faq.json. One URL for EN/ES/FR (switcher in the
// top bar). Pre-rendered by scripts/prerender.js for Google indexing.

import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import SocialImage from '../components/seo/SocialImage';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import PublicTopBar from '../components/layout/PublicTopBar';
import PublicHero from '../components/layout/PublicHero';
import PublicSection from '../components/layout/PublicSection';
import TocLayout from '../components/layout/TocLayout';
import LangSwitcher from '../components/ui/LangSwitcher';
import GetStartedLink from '../components/ui/GetStartedLink';
import FaqList from '../components/ui/FaqList';
import LandingFinalCta from '../components/landing/LandingFinalCta';
import { PINK } from '../components/landing/landingFormat';
import { useFaqDoc } from '../hooks/useFaqDoc';
import { faqJsonLd } from '../utils/faqJsonLd';
import { toBlogLang } from '../utils/blog';

const PATH = '/faq';
const PAGE_URL = `https://orary.app${PATH}`;
const BUTTON = 'px-4 py-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90';

const FAQ = () => {
  const { i18n, t: tApp } = useTranslation();
  const { t, groups } = useFaqDoc();
  const lang = toBlogLang(i18n.resolvedLanguage || i18n.language);
  // Opened from the app's "More" hub: the sign-up CTA becomes a way back. The
  // pre-render has no location.state, so the indexed version doesn't change.
  const fromApp = useLocation().state?.fromApp === true;

  const toc = useMemo(() => groups.map(({ id, title }) => ({ id, label: title })), [groups]);
  const allItems = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  return (
    <div className="min-h-screen bg-slate-50 font-poppins">
      <Helmet>
        <html lang={lang} />
        <title>{t('seoTitle')}</title>
        <meta name="description" content={t('seoDescription')} />
        <link rel="canonical" href={PAGE_URL} />
        <link rel="alternate" hrefLang="en" href={PAGE_URL} />
        <link rel="alternate" hrefLang="es" href={PAGE_URL} />
        <link rel="alternate" hrefLang="fr" href={PAGE_URL} />
        <link rel="alternate" hrefLang="x-default" href={PAGE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={PAGE_URL} />
        <meta property="og:title" content={t('seoTitle')} />
        <meta property="og:description" content={t('seoDescription')} />
        <script type="application/ld+json">{faqJsonLd(allItems)}</script>
      </Helmet>
      <SocialImage path="/faq" title={t('seoTitle')} />

      <PublicTopBar>
        <LangSwitcher />
        {fromApp ? (
          <Link to="/more" className={`inline-flex items-center gap-1.5 ${BUTTON}`} style={{ backgroundColor: PINK }}>
            <ArrowLeft size={14} /> {tApp('more.backToApp')}
          </Link>
        ) : (
          <GetStartedLink className={`hidden sm:block ${BUTTON}`} style={{ backgroundColor: PINK }} withIcon={false}>
            {tApp('landing.getStartedFree')}
          </GetStartedLink>
        )}
      </PublicTopBar>

      <PublicHero badge={t('badge')} title={t('title')}>
        <p className="mt-4 max-w-2xl text-slate-300 leading-relaxed">{t('subtitle')}</p>
      </PublicHero>

      <main className="px-5 xl:px-10 py-10 sm:py-14 max-w-screen-xl mx-auto">
        <TocLayout toc={toc} title={t('onThisPage')}>
          <div className="space-y-6">
            {groups.map(({ id, title, items }) => (
              <PublicSection key={id} id={id} title={title}>
                <FaqList items={items} />
              </PublicSection>
            ))}
          </div>
          <p className="mt-8 text-xs text-slate-500 leading-relaxed">{t('disclaimer')}</p>
        </TocLayout>
      </main>

      <LandingFinalCta lang={lang} title={t('cta.title')} text={t('cta.text')} currentPath={PATH} />
    </div>
  );
};

export default FAQ;
