// src/components/notices/NoticesNavButton/index.jsx
// Desktop sidebar: the "Notices" entry above Settings.

import { useTranslation } from 'react-i18next';
import { useNotices } from '../../../contexts/NoticesContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import RingingBell from '../RingingBell';

const NoticesNavButton = () => {
  const { t } = useTranslation();
  const { unreadCount, isOpen, toggle } = useNotices();
  const colors = useThemeColors();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-label={unreadCount ? t('notices.openUnread', { count: unreadCount }) : undefined}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors hover:bg-gray-50 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-400 ${isOpen ? 'bg-gray-50 dark:bg-slate-800' : ''}`}
    >
      <RingingBell size={20} />
      <span>{t('notices.title')}</span>
      {unreadCount > 0 && (
        <span
          className="ml-auto flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums text-white"
          style={{ backgroundColor: colors.primaryStrong }}
        >
          {unreadCount}
        </span>
      )}
    </button>
  );
};

export default NoticesNavButton;
