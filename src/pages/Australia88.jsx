// src/pages/Australia88.jsx
// Public SEO page: Working Holiday Visa day tracker for Australia (88 days,
// 120 from 1 March 2027). "88 days" stays in titles: it's what people search.
// No auth required. One URL for EN/ES/FR (language switcher in the top bar).
// Same layout as the legal pages: full width, sticky index beside the content
// on desktop. Pre-rendered by scripts/prerender.js for Google/Bing indexing.

import { useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import SocialImage from '../components/seo/SocialImage';
import { useTranslation } from 'react-i18next';
import PublicTopBar from '../components/layout/PublicTopBar';
import TocLayout from '../components/layout/TocLayout';
import GetStartedLink from '../components/ui/GetStartedLink';
import LandingFinalCta from '../components/landing/LandingFinalCta';
import { PINK } from '../components/landing/landingFormat';
import LangSwitcher from '../components/ui/LangSwitcher';
import VisaHero from '../components/australia88Page/VisaHero';
import PublicSection from '../components/layout/PublicSection';
import VisaWhat from '../components/australia88Page/VisaWhat';
import VisaCounting from '../components/australia88Page/VisaCounting';
import VisaCalculator from '../components/australia88Page/VisaCalculator';
import VisaEligible from '../components/australia88Page/VisaEligible';
import VisaEvidence from '../components/australia88Page/VisaEvidence';
import VisaMistakes from '../components/australia88Page/VisaMistakes';
import VisaInOrary from '../components/australia88Page/VisaInOrary';
import VisaFaq from '../components/australia88Page/VisaFaq';
import VisaGuides from '../components/australia88Page/VisaGuides';
import { HOWTO_JSON_LD } from '../components/australia88Page/visaJsonLd';
import { faqJsonLd } from '../utils/faqJsonLd';
import { toBlogLang } from '../utils/blog';

const PATH = '/australia-88';
const PAGE_URL = `https://orary.app${PATH}`;
const TITLE = '88 & 120 Day Tracker Australia — Working Holiday Visa | Orary';

const Calculator = ({ id }) => {
  const { t } = useTranslation();
  return (
    <PublicSection id={id} title={t('australia88Page.demo.title')} subtitle={t('australia88Page.demo.subtitle')}>
      <VisaCalculator />
    </PublicSection>
  );
};

// Page order; the ids are the index anchors (labels: australia88Page.toc.<id>)
const SECTIONS = [
  { id: 'what', Component: VisaWhat },
  { id: 'counting', Component: VisaCounting },
  { id: 'calculator', Component: Calculator },
  { id: 'eligible', Component: VisaEligible },
  { id: 'evidence', Component: VisaEvidence },
  { id: 'mistakes', Component: VisaMistakes },
  { id: 'orary', Component: VisaInOrary },
  { id: 'faq', Component: VisaFaq },
  { id: 'guides', Component: VisaGuides },
];

const AsideCta = () => {
  const { t } = useTranslation();
  return (
    <div className="rounded-3xl bg-slate-900 p-5 text-white">
      <p className="font-semibold">{t('australia88Page.asideCta.title')}</p>
      <p className="mt-1 text-sm text-slate-400">{t('australia88Page.asideCta.text')}</p>
      <GetStartedLink
        className="mt-4 block rounded-xl px-4 py-2.5 text-center text-sm font-semibold text-white transition-opacity hover:opacity-90"
        style={{ backgroundColor: PINK }}
        withIcon={false}
      >
        {t('australia88Page.hero.cta')}
      </GetStartedLink>
    </div>
  );
};

const Australia88 = () => {
  const { t, i18n } = useTranslation();
  const lang = toBlogLang(i18n.resolvedLanguage || i18n.language);
  const toc = useMemo(
    () => SECTIONS.map(({ id }) => ({ id, label: t(`australia88Page.toc.${id}`) })),
    [t]
  );
  const faqItems = t('australia88Page.faq.items', { returnObjects: true });

  return (
    <div className="min-h-screen bg-slate-50 font-poppins">
      <Helmet>
        <html lang={lang} />
        <title>{TITLE}</title>
        <meta
          name="description"
          content="Track your 88 days (120 from March 2027) for the Australian Working Holiday Visa (subclass 417 & 462). Understand how days are counted, use our free calculator, and let Orary count automatically from your real shift hours."
        />
        <link rel="canonical" href={PAGE_URL} />

        {/* hreflang: one URL serves EN/ES/FR via the language switcher */}
        <link rel="alternate" hrefLang="en" href={PAGE_URL} />
        <link rel="alternate" hrefLang="es" href={PAGE_URL} />
        <link rel="alternate" hrefLang="fr" href={PAGE_URL} />
        <link rel="alternate" hrefLang="x-default" href={PAGE_URL} />

        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content="Track your 88 days (120 from March 2027) for the Australian Working Holiday Visa automatically. Free calculator included." />
        <meta property="og:url" content={PAGE_URL} />
        <meta property="og:type" content="website" />

        <script type="application/ld+json">{HOWTO_JSON_LD}</script>
        {Array.isArray(faqItems) && <script type="application/ld+json">{faqJsonLd(faqItems)}</script>}
      </Helmet>
      <SocialImage path="/australia-88" title={TITLE} topic="visa" />

      <PublicTopBar>
        <LangSwitcher />
        <GetStartedLink
          className="hidden sm:block px-4 py-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: PINK }}
          withIcon={false}
        >
          {t('australia88Page.hero.cta')}
        </GetStartedLink>
      </PublicTopBar>

      <VisaHero lang={lang} calculatorId="calculator" />

      <main className="px-5 xl:px-10 py-10 sm:py-14 max-w-screen-xl mx-auto">
        <TocLayout toc={toc} title={t('australia88Page.toc.title')} asideExtra={<AsideCta />}>
          <div className="space-y-6">
            {SECTIONS.map(({ id, Component }) => <Component key={id} id={id} lang={lang} />)}
          </div>
          <p className="mt-8 text-xs text-slate-500 leading-relaxed">{t('australia88Page.footer.disclaimer')}</p>
        </TocLayout>
      </main>

      <LandingFinalCta
        lang={lang}
        title={t('australia88Page.cta.title')}
        text={t('australia88Page.cta.subtitle')}
        currentPath={PATH}
      />
    </div>
  );
};

export default Australia88;
