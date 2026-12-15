// src/components/settings/SettingsGroup/index.jsx
// A foldable group of settings rows (Work and pay, Location, App, Account),
// in one card with its header, so categories stand apart from their rows.
// Rows with a `detail` open it in place of the list (SettingsDetailHost).
// `alwaysOpen`: can't be folded (the visa card, key for those who have it).
// `columns`: short one-line rows two per line (Account), to keep it compact.
// Remembers whether it was open, and opens by itself when the URL points at a
// card inside it (/settings#goals → "Work and pay").

import { useLocation } from 'react-router-dom';
import CollapsibleSection from '../../ui/CollapsibleSection';
import { SettingsDetailHost } from '../SettingsDetail';

const SettingsGroup = ({ id, title, summary, icon, anchors = [], className = '', columns = false, alwaysOpen = false, children }) => {
  const { hash } = useLocation();
  const targeted = anchors.includes(hash.replace('#', ''));

  return (
    <CollapsibleSection
      title={title}
      summary={summary}
      icon={icon}
      storageKey={`orary_settings_group_${id}`}
      forceOpen={targeted}
      variant="card"
      alwaysOpen={alwaysOpen}
      className={className}
    >
      <SettingsDetailHost>
      {columns ? (
        // Short rows side by side, hairlines from the 1px gaps
        <div className="grid sm:grid-cols-2 gap-px bg-gray-100 dark:bg-slate-700 [&>*]:bg-white dark:[&>*]:bg-slate-800">
          {children}
        </div>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-slate-700">{children}</div>
      )}
      </SettingsDetailHost>
    </CollapsibleSection>
  );
};

export default SettingsGroup;
