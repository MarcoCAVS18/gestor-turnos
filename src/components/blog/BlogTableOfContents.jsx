// src/components/blog/BlogTableOfContents.jsx
// "On this page" list for the article sidebar. Highlights the section being read.

import React, { useEffect, useState } from 'react';
import { BLOG_ACCENT, blogHeadingId } from '../../utils/blog';

const BlogTableOfContents = ({ headings, title }) => {
  const [active, setActive] = useState(null);

  useEffect(() => {
    const els = headings.map((h) => document.getElementById(blogHeadingId(h))).filter(Boolean);
    if (!els.length || typeof IntersectionObserver === 'undefined') return undefined;
    // A heading becomes current once it passes the upper part of the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: '-80px 0px -65% 0px' }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 2) return null;

  return (
    <nav aria-label={title}>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</p>
      <ul className="space-y-0.5 border-l border-slate-200">
        {headings.map((h) => {
          const id = blogHeadingId(h);
          const isActive = id === active;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                className={`-ml-px block border-l-2 py-1 pl-3 text-sm leading-snug transition-colors ${
                  isActive ? 'font-semibold text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
                style={isActive ? { borderColor: BLOG_ACCENT } : undefined}
              >
                {h}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default BlogTableOfContents;
