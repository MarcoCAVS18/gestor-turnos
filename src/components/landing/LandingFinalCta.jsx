// src/components/landing/LandingFinalCta.jsx
// Last call to sign up, and the page footer with the public links. Other
// public pages reuse it with their own title/text; the current page's own
// link is left out. The landing (en/es/fr) passes launchBadge: the Fazier
// launch badge, in the static HTML the prerender writes so Fazier's check
// finds it without running JavaScript.

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import GetStartedLink from '../ui/GetStartedLink';
import { PINK } from './landingFormat';
import { blogPath } from '../../utils/blog';

// Fazier's own embed (featured, dark theme): 182×43 SVG shown at 250 px wide
const FAZIER_BADGE = 'https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=featured&theme=dark';

// Real links, so search engines reach /es and /fr from the other pages. "/"
// follows the app language, hence the change of language on click.
const LANDINGS = [
  { code: 'en', to: '/', label: 'English' },
  { code: 'es', to: '/es', label: 'Español' },
  { code: 'fr', to: '/fr', label: 'Français' },
];

const LandingFinalCta = ({ lang, title, text, currentPath, launchBadge = false }) => {
  const { t, i18n } = useTranslation();
  const links = [
    { to: '/australia-88', label: t('legal.footer.visa88') },
    { to: blogPath(lang), label: 'Blog' },
    { to: '/faq', label: t('legal.footer.faq') },
    { to: '/privacy', label: t('legal.footer.privacy') },
    { to: '/terms', label: t('legal.footer.terms') },
  ];

  return (
    <footer className="bg-slate-900 px-5 pt-14 pb-10 text-center">
      <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{title || t('landing.finalCta.title')}</h2>
      <p className="mt-2 text-slate-400 max-w-xl mx-auto">{text || t('landing.finalCta.text')}</p>
      <GetStartedLink
        className="mt-6 inline-block rounded-xl px-6 py-3 font-semibold text-white transition-opacity hover:opacity-90"
        style={{ backgroundColor: PINK }}
        withIcon={false}
      >
        {t('landing.getStartedFree')}
      </GetStartedLink>
      <nav className="mt-12 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-400">
        {links.filter((l) => l.to !== currentPath).map((l) => (
          <Link key={l.to} to={l.to} className="hover:text-white transition-colors">{l.label}</Link>
        ))}
      </nav>
      <nav aria-label="Language" className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-400">
        {LANDINGS.map((l) => (
          <Link key={l.code} to={l.to} hrefLang={l.code} lang={l.code} onClick={() => i18n.changeLanguage(l.code)} className="hover:text-white transition-colors">
            {l.label}
          </Link>
        ))}
      </nav>
      {launchBadge && (
        <a href="https://fazier.com" target="_blank" rel="noopener noreferrer" className="mt-8 inline-block">
          <img src={FAZIER_BADGE} width={250} height={59} alt="Fazier badge" loading="lazy" />
        </a>
      )}
      <p className="mt-4 text-xs text-slate-400">© {new Date().getFullYear()} Orary</p>
    </footer>
  );
};

export default LandingFinalCta;
