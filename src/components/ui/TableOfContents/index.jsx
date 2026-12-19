// src/components/ui/TableOfContents/index.jsx
// "On this page" list for long pages (blog articles, legal texts). Highlights
// the section being read. items: [{ id, label }], ids must exist in the page.

import React, { useEffect, useState } from 'react';

const TableOfContents = ({ items, title, accent = '#EC4899' }) => {
  const [active, setActive] = useState(null);

  useEffect(() => {
    const els = items.map((item) => document.getElementById(item.id)).filter(Boolean);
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
  }, [items]);

  if (items.length < 2) return null;

  return (
    <nav aria-label={title}>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</p>
      <ul className="space-y-0.5 border-l border-slate-200 dark:border-slate-700">
        {items.map(({ id, label }) => {
          const isActive = id === active;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                className={`-ml-px block border-l-2 py-1 pl-3 text-sm leading-snug transition-colors ${
                  isActive
                    ? 'font-semibold text-slate-900 dark:text-white'
                    : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
                style={isActive ? { borderColor: accent } : undefined}
              >
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default TableOfContents;
