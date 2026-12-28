// src/components/notices/NoticeRow/index.jsx
// One notice: the whole row opens it. News and dates can be removed with a
// swipe, or with the × that shows on hover or keyboard focus (always there for
// screen readers).

import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { localizeText } from '../../../utils/localizeText';

const SWIPE_DISTANCE = 90;
const SWIPE_SPEED = 500;

const NoticeRow = ({ notice, onOpen, onDismiss }) => {
  const { t, i18n } = useTranslation();
  // The browser sends a click after a swipe: it must not open the notice.
  // Cleared by the next touch, not a timer: that click can come late.
  const dragged = useRef(false);
  const { id, key, params, urgent, unread, dismissible } = notice;
  const say = (part) => (key ? t(`notices.items.${key}.${part}`, params) : localizeText(notice[part], i18n.language));
  const title = say('title');

  const tone = urgent
    ? 'text-amber-700 dark:text-amber-400'
    : unread ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-slate-300';

  const swipe = dismissible && {
    drag: 'x',
    dragDirectionLock: true,
    dragSnapToOrigin: true,
    onDragStart: () => { dragged.current = true; },
    onDragEnd: (_, { offset, velocity }) => {
      if (Math.abs(offset.x) > SWIPE_DISTANCE || Math.abs(velocity.x) > SWIPE_SPEED) onDismiss(id);
    },
  };

  return (
    <motion.li
      layout="position"
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      className="group relative"
      onPointerDownCapture={() => { dragged.current = false; }}
      {...swipe}
    >
      <button
        type="button"
        // detail 0: opened with the keyboard
        onClick={(e) => { if (!dragged.current || e.detail === 0) onOpen(notice); }}
        className={`w-full rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-gray-50 dark:hover:bg-slate-700/60 ${dismissible ? 'md:pr-10' : ''}`}
      >
        <span className={`block text-sm leading-snug ${unread ? 'font-semibold' : 'font-normal'} ${tone}`}>
          {title}
          {unread && <span className="sr-only"> ({t('notices.unread')})</span>}
        </span>
        <span className="mt-0.5 block text-xs text-gray-500 dark:text-slate-400">{say('text')}</span>
      </button>
      {dismissible && (
        <button
          type="button"
          onClick={() => onDismiss(id)}
          aria-label={t('notices.dismiss', { title })}
          className="sr-only md:not-sr-only md:!absolute md:right-1.5 md:top-1.5 md:flex md:h-7 md:w-7 md:items-center md:justify-center md:rounded-lg md:opacity-0 text-lg leading-none text-gray-500 hover:bg-gray-200 dark:text-slate-400 dark:hover:bg-slate-600 group-hover:opacity-100 focus-visible:opacity-100"
        >
          ×
        </button>
      )}
    </motion.li>
  );
};

export default NoticeRow;
