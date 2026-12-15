// src/components/settings/SettingsGroup/index.jsx
// A foldable group of settings cards (Account, Work and pay, Location, App).
// Remembers whether it was open, and opens by itself when the URL points at a
// card inside it (/settings#goals → "Work and pay").

import { useLocation } from 'react-router-dom';
import CollapsibleSection from '../../ui/CollapsibleSection';

const SettingsGroup = ({ id, title, summary, icon, anchors = [], children }) => {
  const { hash } = useLocation();
  const targeted = anchors.includes(hash.replace('#', ''));

  return (
    <CollapsibleSection
      title={title}
      summary={summary}
      icon={icon}
      storageKey={`orary_settings_group_${id}`}
      forceOpen={targeted}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-start">
        {children}
      </div>
    </CollapsibleSection>
  );
};

export default SettingsGroup;
