// src/components/blog/BlogTableOfContents.jsx
// Article sidebar index: the generic TableOfContents fed with the article's
// h2 headings (ids from blogHeadingId).

import React, { useMemo } from 'react';
import TableOfContents from '../ui/TableOfContents';
import { BLOG_ACCENT, blogHeadingId } from '../../utils/blog';

const BlogTableOfContents = ({ headings, title }) => {
  const items = useMemo(() => headings.map((h) => ({ id: blogHeadingId(h), label: h })), [headings]);
  return <TableOfContents items={items} title={title} accent={BLOG_ACCENT} />;
};

export default BlogTableOfContents;
