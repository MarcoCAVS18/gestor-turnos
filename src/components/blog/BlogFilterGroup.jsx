// src/components/blog/BlogFilterGroup.jsx
// One filter of the blog index (country or topic). A row of scrollable chips on
// mobile, a vertical list in the desktop sidebar. Options with no matching
// articles stay visible but disabled, so the list doesn't jump around.

import React from 'react';

/**
 * @param {string} label
 * @param {{value: string, label: string, count: number}[]} options
 * @param {string} value      Selected value ('' = all).
 * @param {string} allLabel   Label of the "all" option.
 * @param {number} allCount
 * @param {(value: string) => void} onChange
 */
const BlogFilterGroup = ({ label, options, value, allLabel, allCount, onChange }) => {
  const items = [{ value: '', label: allLabel, count: allCount }, ...options];

  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <div className="relative">
      <div className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0">
        {items.map((it) => {
          const active = it.value === value;
          const empty = !active && it.count === 0;
          return (
            <button
              key={it.value || 'all'}
              type="button"
              onClick={() => onChange(active ? '' : it.value)}
              disabled={empty}
              aria-pressed={active}
              className={`flex flex-none items-center justify-between gap-2 whitespace-nowrap rounded-lg border px-3 py-1.5 text-sm transition-colors lg:border-transparent lg:px-2.5 ${
                active
                  ? 'border-slate-900 bg-slate-900 font-semibold text-white'
                  : empty
                    ? 'cursor-default border-slate-200 text-slate-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:bg-transparent'
              }`}
            >
              <span>{it.label}</span>
              <span className={`text-xs tabular-nums ${active ? 'text-white/70' : 'text-slate-500'}`}>{it.count}</span>
            </button>
          );
        })}
      </div>
      {/* Fade at the right edge on mobile: there are more chips to swipe to */}
      <div className="pointer-events-none absolute inset-y-0 -right-5 w-10 bg-gradient-to-l from-slate-50 lg:hidden" aria-hidden="true" />
      </div>
    </div>
  );
};

export default BlogFilterGroup;
