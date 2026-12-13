// src/components/settings/SettingsSection/index.jsx

import React from 'react';
import Card from '../../ui/Card';

const SettingsSection = ({
  icon: Icon,
  title,
  children,
  anchor, // target for links like /settings#goals (see useScrollToAnchor)
  className = ''
}) => {
  return (
    <Card className={`flex flex-col scroll-mt-20 ${className}`} data-anchor={anchor}>
      <div className="flex items-center mb-4">
        <Icon className="h-5 w-5 text-gray-500 mr-2" />
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      <div className="flex-1">
        {children}
      </div>
    </Card>
  );
};

export default SettingsSection;