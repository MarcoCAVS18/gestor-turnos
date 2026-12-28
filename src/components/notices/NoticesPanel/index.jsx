// src/components/notices/NoticesPanel/index.jsx
// The list of notices: a small box beside the sidebar entry on desktop, a
// sheet from the bottom on phones. About four notices fit; the rest scroll.

import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useNotices } from '../../../contexts/NoticesContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { useTopEscape } from '../../../hooks/useTopEscape';
import LiveModeActiveModal from '../../modals/liveMode/LiveModeActiveModal';
import FinishedShiftFlight from '../FinishedShiftFlight';
import NoticeRow from '../NoticeRow';

const OpenPanel = () => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const isMobile = useIsMobile();
  const reduceMotion = useReducedMotion();
  const panelRef = useRef(null);
  const { notices, unreadCount, close, follow, dismiss, markAllRead } = useNotices();
  useTopEscape(close);

  // Keyboard users land in the panel and go back to where they were
  useEffect(() => {
    const before = document.activeElement;
    panelRef.current?.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  }, []);

  const hidden = reduceMotion ? { opacity: 0 } : isMobile ? { y: '100%' } : { opacity: 0, x: -8 };

  return (
    <div className="fixed inset-0 z-50">
      <motion.div
        className="absolute inset-0 touch-none bg-black/40 md:bg-transparent"
        onClick={close}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
      />
      <motion.section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="notices-title"
        tabIndex={-1}
        initial={hidden}
        animate={{ opacity: 1, x: 0, y: 0 }}
        exit={hidden}
        transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
        className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-white px-2 pt-4 shadow-2xl outline-none dark:bg-slate-800 pb-[calc(1rem+env(safe-area-inset-bottom))] md:inset-x-auto md:bottom-4 md:left-[18.75rem] md:w-80 md:rounded-2xl md:pb-2 md:pt-3"
      >
        <div className="flex items-baseline justify-between gap-4 px-3 pb-1.5">
          <h2 id="notices-title" className="text-base font-semibold text-gray-900 dark:text-white">{t('notices.title')}</h2>
          {unreadCount > 0 && (
            <button type="button" onClick={markAllRead} className="text-xs font-medium hover:underline" style={{ color: colors.primaryText }}>
              {t('notices.markAllRead')}
            </button>
          )}
        </div>
        {notices.length === 0 ? (
          <p className="px-3 pb-3 pt-1 text-sm text-gray-500 dark:text-slate-400">{t('notices.empty')}</p>
        ) : (
          <ul className="max-h-72 overflow-y-auto overflow-x-hidden overscroll-contain">
            <AnimatePresence initial={false}>
              {notices.map((notice) => (
                <NoticeRow key={notice.id} notice={notice} onOpen={follow} onDismiss={dismiss} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </motion.section>
    </div>
  );
};

const NoticesPanel = () => {
  const { isOpen, isLiveOpen, closeLive } = useNotices();
  return (
    <>
      <AnimatePresence>{isOpen && <OpenPanel />}</AnimatePresence>
      <FinishedShiftFlight />
      <LiveModeActiveModal isOpen={isLiveOpen} onClose={closeLive} />
    </>
  );
};

export default NoticesPanel;
