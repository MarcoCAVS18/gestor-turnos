// src/components/integrations/IntegrationRow.jsx
// One integration: coloured icon, title and one-line explanation, the control
// on the right (a switch, a badge…) and optional extra content underneath.

import React from 'react';

const IntegrationRow = ({ icon: Icon, color, title, description, control, children }) => (
  <div className="p-4">
    <div className="flex items-start gap-3">
      <span
        className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
        style={{ backgroundColor: `${color}1A`, color }}
      >
        <Icon size={20} />
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 dark:text-gray-100">{title}</p>
        {description && <div className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{description}</div>}
      </div>
      {control && <div className="flex-shrink-0 pt-1">{control}</div>}
    </div>
    {children && <div className="mt-3 pl-[52px]">{children}</div>}
  </div>
);

export default IntegrationRow;
