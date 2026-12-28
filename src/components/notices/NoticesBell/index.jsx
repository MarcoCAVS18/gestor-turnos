// src/components/notices/NoticesBell/index.jsx
// Phone header: opens the notices, with how many are unread.

import { useTranslation } from 'react-i18next';
import { useNotices } from '../../../contexts/NoticesContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import RingingBell from '../RingingBell';

const NoticesBell = () => {
  const { t } = useTranslation();
  const { unreadCount, isOpen, toggle } = useNotices();
  const colors = useThemeColors();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-label={unreadCount ? t('notices.openUnread', { count: unreadCount }) : t('notices.title')}
      className="relative flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 hover:bg-white/15 active:scale-95"
    >
      <RingingBell className="h-5 w-5 text-white" />
      {unreadCount > 0 && (
        <span
          className="absolute right-0.5 top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold leading-none tabular-nums"
          style={{ color: colors.primaryStrong }}
        >
          {unreadCount}
        </span>
      )}
    </button>
  );
};

export default NoticesBell;
