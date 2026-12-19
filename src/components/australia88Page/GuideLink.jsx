// src/components/australia88Page/GuideLink.jsx
// "Read more" link from a section of the 88-day page to a blog article, in the
// page language (every article linked here exists in en, es and fr).

import { Link } from 'react-router-dom';
import { PINK } from '../landing/landingFormat';
import { blogPath } from '../../utils/blog';

const GuideLink = ({ lang, slug, children }) => (
  <Link
    to={blogPath(lang, slug)}
    className="mt-5 inline-block text-sm font-medium underline underline-offset-4 decoration-1 hover:decoration-2"
    style={{ color: PINK }}
  >
    {children}
  </Link>
);

export default GuideLink;
