// src/components/landing/LandingReadAndAsk.jsx
// Four blog articles (in the page language) and four quick questions side by
// side. The article links are also how Google finds the blog from the home.

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import LandingSection from './LandingSection';
import { PINK } from './landingFormat';
import { blogPath } from '../../utils/blog';

const LandingReadAndAsk = ({ lang }) => {
  const { t } = useTranslation();
  const posts = t('landing.blog.posts', { returnObjects: true });
  const questions = t('landing.faq.items', { returnObjects: true });

  return (
    <LandingSection id="read" tone="white">
      <div className="grid gap-12 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t('landing.blog.title')}</h2>
          <ul className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
            {Array.isArray(posts) && posts.map((post) => (
              <li key={post.slug}>
                <Link to={blogPath(lang, post.slug)} className="block py-3.5 leading-snug text-slate-800 hover:text-slate-950 hover:underline underline-offset-4">
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
          <Link to={blogPath(lang)} className="mt-4 inline-block text-sm font-medium underline underline-offset-4 decoration-1 hover:decoration-2" style={{ color: PINK }}>
            {t('landing.blog.all')}
          </Link>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t('landing.faq.title')}</h2>
          <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
            {Array.isArray(questions) && questions.map(([q, a]) => (
              <details key={q} className="group py-3.5">
                <summary className="flex cursor-pointer list-none items-center gap-3 font-medium text-slate-800 [&::-webkit-details-marker]:hidden">
                  <span className="flex-1">{q}</span>
                  <ChevronDown size={16} className="flex-shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{a}</p>
              </details>
            ))}
          </div>
          <Link to="/faq" className="mt-4 inline-block text-sm font-medium underline underline-offset-4 decoration-1 hover:decoration-2" style={{ color: PINK }}>
            {t('landing.faq.all')}
          </Link>
        </div>
      </div>
    </LandingSection>
  );
};

export default LandingReadAndAsk;
