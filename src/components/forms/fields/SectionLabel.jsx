// src/components/forms/fields/SectionLabel.jsx
// Small uppercase label above a group of fields (Job, Date, Break…).

import React from 'react';

const SectionLabel = ({ children, htmlFor }) => {
  const cls = 'block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2';
  return htmlFor ? <label htmlFor={htmlFor} className={cls}>{children}</label> : <p className={cls}>{children}</p>;
};

export default SectionLabel;
