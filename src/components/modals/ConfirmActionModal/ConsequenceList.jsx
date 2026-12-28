// src/components/modals/ConfirmActionModal/ConsequenceList.jsx
// What will happen, said before anything else: the main consequence in large
// text, then every other one on its own line. All at full contrast, no tints.
// The copy comes from our own locale files and carries <strong> tags.

import React from 'react';

const ConsequenceList = ({ lead, items = [] }) => (
  <div className="text-gray-900 dark:text-gray-100">
    {/* The locale's <strong class="text-red-600"> is too dark on slate-900 */}
    <p
      className="text-base leading-relaxed sm:text-lg sm:leading-relaxed dark:[&_.text-red-600]:text-red-400"
      dangerouslySetInnerHTML={{ __html: lead }}
    />
    {items.length > 0 && (
      <ul className="mt-4 divide-y divide-gray-200 border-y border-gray-200 text-sm leading-relaxed dark:divide-slate-700 dark:border-slate-700">
        {items.map((html) => <li key={html} className="py-3" dangerouslySetInnerHTML={{ __html: html }} />)}
      </ul>
    )}
  </div>
);

export default ConsequenceList;
