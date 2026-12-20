// src/components/australia88Page/VisaGuides.jsx
// The Working Holiday articles in the page language (links also help Google
// find them from here).

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PublicSection from '../layout/PublicSection';
import { blogPath } from '../../utils/blog';

const VisaGuides = ({ id, lang }) => {
  const { t } = useTranslation();
  const posts = t('australia88Page.guides.posts', { returnObjects: true });

  return (
    <PublicSection id={id} title={t('australia88Page.guides.title')}>
      <ul className="divide-y divide-slate-200 border-y border-slate-200">
        {Array.isArray(posts) && posts.map(([slug, title]) => (
          <li key={slug}>
            <Link to={blogPath(lang, slug)} className="block py-3.5 leading-snug text-slate-800 hover:text-slate-950 hover:underline underline-offset-4">
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </PublicSection>
  );
};

export default VisaGuides;
