// src/components/landing/LandingFinalCta.jsx
// Last call to sign up, and the page footer with the public links.

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PINK } from './landingFormat';
import { blogPath } from '../../utils/blog';

const LandingFinalCta = ({ lang }) => {
  const { t } = useTranslation();
  const links = [
    { to: '/australia-88', label: t('legal.footer.visa88') },
    { to: blogPath(lang), label: 'Blog' },
    { to: '/faq', label: t('legal.footer.faq') },
    { to: '/privacy', label: t('legal.footer.privacy') },
    { to: '/terms', label: t('legal.footer.terms') },
  ];

  return (
    <footer className="bg-slate-900 px-5 pt-14 pb-10 text-center">
      <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t('landing.finalCta.title')}</h2>
      <p className="mt-2 text-slate-400">{t('landing.finalCta.text')}</p>
      <Link
        to="/register"
        className="mt-6 inline-block rounded-xl px-6 py-3 font-semibold text-white transition-opacity hover:opacity-90"
        style={{ backgroundColor: PINK }}
      >
        {t('landing.getStartedFree')}
      </Link>
      <nav className="mt-12 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-400">
        {links.map((l) => (
          <Link key={l.to} to={l.to} className="hover:text-white transition-colors">{l.label}</Link>
        ))}
      </nav>
      <p className="mt-4 text-xs text-slate-500">© {new Date().getFullYear()} Orary</p>
    </footer>
  );
};

export default LandingFinalCta;
