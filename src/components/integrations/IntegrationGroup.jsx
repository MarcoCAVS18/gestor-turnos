// src/components/integrations/IntegrationGroup.jsx
// A titled group of rows in one card (grouped list, like iOS/Android settings).

import React from 'react';
import Card from '../ui/Card';

const IntegrationGroup = ({ title, children }) => (
  <section>
    {title && <h2 className="px-1 mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">{title}</h2>}
    <Card padding="none" className="divide-y divide-gray-100 dark:divide-slate-700/60 overflow-hidden">
      {children}
    </Card>
  </section>
);

export default IntegrationGroup;
