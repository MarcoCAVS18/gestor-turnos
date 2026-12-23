// src/components/settings/SettingsRow/index.jsx
// One line of a settings list: icon, title, short description and the control
// on the right (switch, value, select...). Rows with `onClick` or `to` become a
// button/link with a chevron. `children` is extra content shown under the row
// (e.g. options that appear when a switch is on), aligned with the title.
// With `detail`, tapping the row opens that editor in place of the group's
// list (see SettingsDetail), so the card doesn't stretch.
// `valueOnMobile={false}` hides a long summary value on phones.
// `wide` controls (selects, segmented) drop under the title on phones.
// `status` is the auto-save state (see useAutoSave): errors show under the
// description; "Saving/Saved" only in an open detail's header.

import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import SaveStatus from '../SaveStatus';
import Switch from '../../ui/Switch';
import { useSettingsDetail, SettingsDetailPortal } from '../SettingsDetail';
import { useThemeColors } from '../../../hooks/useThemeColors';

// Compact select for the right side of a row
export const SettingsSelect = ({ className = '', children, ...props }) => (
  <select
    {...props}
    className={`w-full sm:w-auto sm:max-w-[14rem] min-h-[36px] pl-3 pr-8 rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-700 text-sm text-gray-900 dark:text-white truncate focus:outline-none focus:ring-2 disabled:opacity-50 ${className}`}
  >
    {children}
  </select>
);

// Label + switch, for turning a feature on inside its detail
export const SettingsSwitchLine = ({ label, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4 p-3 rounded-xl bg-gray-50 dark:bg-slate-700/50">
    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{label}</span>
    <Switch checked={checked} onChange={onChange} label={label} />
  </div>
);

const SettingsRow = ({
  icon: Icon,
  title,
  description,
  control,
  value,
  onClick,
  to,
  danger = false,
  anchor,
  status,
  detail,
  wide = false,
  valueOnMobile = true,
  children,
}) => {
  const colors = useThemeColors();
  const detailHost = useSettingsDetail();
  const detailId = anchor || title;
  const handleClick = detail && detailHost ? () => detailHost.open(detailId) : onClick;
  const interactive = Boolean(handleClick || to);
  const iconColor = danger ? '#EF4444' : colors.primary;

  const line = (
    <div className={`flex items-center gap-3 min-h-[44px] ${wide ? 'flex-wrap sm:flex-nowrap' : ''}`}>
      {Icon && (
        <span
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: danger ? 'rgba(239, 68, 68, 0.12)' : colors.transparent10 }}
        >
          <Icon size={18} style={{ color: iconColor }} />
        </span>
      )}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${danger ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-gray-100'}`}>{title}</p>
        {description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{description}</p>}
        {/* Only errors: a "Saved" line would push the rows around */}
        <SaveStatus status={status?.state === 'error' ? status : null} className="mt-0.5" />
      </div>
      {value !== undefined && value !== null && (
        <span className={`text-sm text-gray-500 dark:text-gray-400 flex-shrink-0 max-w-[45%] truncate text-right ${valueOnMobile ? '' : 'hidden sm:inline'}`}>{value}</span>
      )}
      {control && (
        <div className={wide ? `w-full sm:w-auto sm:flex-shrink-0 ${Icon ? 'pl-12 sm:pl-0' : ''}` : 'flex-shrink-0'}>{control}</div>
      )}
      {interactive && (
        <ChevronRight
          size={18}
          className="text-gray-300 dark:text-slate-500 flex-shrink-0"
        />
      )}
    </div>
  );

  const rowClass = 'block w-full text-left px-4 py-3 transition-colors';
  const hoverClass = 'hover:bg-gray-50 dark:hover:bg-slate-700/50';
  const extra = children ? <div className={`pb-4 px-4 ${Icon ? 'sm:pl-16' : ''}`}>{children}</div> : null;

  if (to) {
    return <Link to={to} className={`${rowClass} ${hoverClass}`} data-anchor={anchor}>{line}</Link>;
  }
  if (handleClick) {
    return (
      <div id={anchor} className="scroll-mt-20" data-anchor={anchor}>
        <button type="button" onClick={handleClick} className={`${rowClass} ${hoverClass}`}>
          {line}
        </button>
        {detail && (
          <SettingsDetailPortal id={detailId} title={title} status={status}>{detail}</SettingsDetailPortal>
        )}
      </div>
    );
  }
  return (
    <div id={anchor} className="scroll-mt-20" data-anchor={anchor}>
      <div className="px-4 py-3">{line}</div>
      {extra}
    </div>
  );
};

export default SettingsRow;
