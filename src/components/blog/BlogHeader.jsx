// src/components/blog/BlogHeader.jsx
// Top bar shared by the blog index and the articles: logo + "Blogary" wordmark,
// language switch and a right-hand action.

import React from 'react';
import { Link } from 'react-router-dom';
import { BLOG_ACCENT, blogPath } from '../../utils/blog';

/**
 * @param {string} lang            Current blog language.
 * @param {{lang: string, to: string}[]} languages  Versions available for this page.
 * @param {React.ReactNode} children  Right-hand action (CTA or back link).
 */
const BlogHeader = ({ lang, languages = [], children }) => (
  <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
    <div className="mx-auto flex max-w-screen-xl items-center justify-between gap-3 px-5 py-3 xl:px-10">
      <Link to={blogPath(lang)} className="flex items-center gap-2" aria-label="Blogary">
        <img src="/assets/SVG/logo.svg" alt="" className="h-7 w-7" />
        <span className="text-lg font-extrabold tracking-tight text-slate-900">
          Blog<span style={{ color: BLOG_ACCENT }}>ary</span>
        </span>
      </Link>
      <div className="flex items-center gap-2">
        {languages.length > 1 && (
          <nav className="flex items-center rounded-lg border border-slate-200 p-0.5" aria-label="Language">
            {languages.map((l) => (
              <Link
                key={l.lang}
                to={l.to}
                hrefLang={l.lang}
                aria-current={l.lang === lang ? 'true' : undefined}
                className={`rounded-md px-2 py-1 text-xs font-semibold uppercase transition-colors ${
                  l.lang === lang ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {l.lang}
              </Link>
            ))}
          </nav>
        )}
        {children}
      </div>
    </div>
  </header>
);

export default BlogHeader;
