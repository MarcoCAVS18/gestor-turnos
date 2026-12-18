// src/components/blog/BlogPostMeta.jsx
// "Topic · Australia, New Zealand · 6 min" line shown above an article title.

import React from 'react';
import { blogCountryLabel, blogTopicLabel } from '../../utils/blog';

const BlogPostMeta = ({ post, lang, minLabel = 'min', className = '' }) => {
  const parts = [
    blogTopicLabel(post.topic, lang),
    post.countries?.length ? post.countries.map((c) => blogCountryLabel(c, lang)).join(', ') : null,
    post.readingTime ? `${post.readingTime} ${minLabel}` : null,
  ].filter(Boolean);

  return (
    <p className={`text-xs text-slate-500 ${className}`}>
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>}
          {i === 0 ? <span className="font-semibold text-slate-700">{part}</span> : part}
        </React.Fragment>
      ))}
    </p>
  );
};

export default BlogPostMeta;
