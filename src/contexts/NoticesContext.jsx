// src/contexts/NoticesContext.jsx
// The notices of the signed-in user and the open/closed state of their panel,
// shared by the bell (phone header), the sidebar entry and the visa page.
// Also keeps the phone reminders for deadlines up to date.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from './AppContext';
import { useLiveModeContext } from './LiveModeContext';
import { useBlogLink } from '../hooks/useBlogLink';
import { useBroadcasts } from '../hooks/useBroadcasts';
import { useFinishedShiftArrival } from '../hooks/useFinishedShiftArrival';
import { useLodgeDeadline } from '../hooks/useLodgeDeadline';
import { useFormatHours } from '../hooks/useFormatHours';
import { getNotices, getDeadlineReminders } from '../services/notices';
import { syncDeadlineReminders } from '../services/native/deadlineReminderService';
import { BROADCAST_PREFIX } from '../data/notices/app';
import { LIVE_FINISHED_PREFIX } from '../data/notices/live';
import { toLocalDateKey } from '../utils/time';
import { formatCurrencyExact } from '../utils/currency';
import logger from '../utils/logger';

// Finished-shift notices age out in days, so only the latest dismissals matter
const KEEP_FINISHED = 10;

const NoticesContext = createContext(null);

export const useNotices = () => useContext(NoticesContext);

export const NoticesProvider = ({ onEditWork, onEditShift, children }) => {
  const navigate = useNavigate();
  const blogLink = useBlogLink();
  const {
    works, shifts, calculatePayment, holidayCountry, australia88VisaYear, australia88SecondVisaRule, australia88Subclass,
    noticesRead, noticesDismissed, deadlineReminders, language, savePreferences,
  } = useApp();
  const { liveSession, selectedWork: liveWork, isLongRunning, isForgotten, setPostponedPromptId } = useLiveModeContext();
  const formatHours = useFormatHours();
  const broadcasts = useBroadcasts();
  const lodgeOutOfReach = useLodgeDeadline()?.status === 'outOfReach';
  const [isOpen, setIsOpen] = useState(false);
  const [isLiveOpen, setIsLiveOpen] = useState(false);
  const todayKey = toLocalDateKey(new Date());

  const describeShift = useCallback((shift) => {
    const { hours, totalWithDiscount } = calculatePayment(shift);
    return { time: formatHours(hours), earnings: formatCurrencyExact(totalWithDiscount) };
  }, [calculatePayment, formatHours]);

  const longSessionId = isLongRunning ? liveSession?.id : null;

  const context = useMemo(() => ({
    country: holidayCountry,
    works: works || [],
    shifts: shifts || [],
    describeShift,
    broadcasts,
    longSession: longSessionId ? { id: longSessionId, job: liveWork?.name || '' } : null,
    visaYear: australia88VisaYear,
    secondVisaRule: australia88SecondVisaRule,
    subclass: australia88Subclass,
    lodgeOutOfReach,
    dismissed: noticesDismissed,
    read: noticesRead,
    todayKey,
  }), [holidayCountry, works, shifts, describeShift, broadcasts, longSessionId, liveWork?.name, australia88VisaYear, australia88SecondVisaRule, australia88Subclass, lodgeOutOfReach, noticesDismissed, noticesRead, todayKey]);

  const notices = useMemo(() => getNotices(context), [context]);
  const { arriving, landings, land } = useFinishedShiftArrival(notices, liveSession?.id);

  // Compared as text: works reload often and must not reschedule every time
  const reminders = JSON.stringify(deadlineReminders ? getDeadlineReminders(context) : []);
  useEffect(() => {
    syncDeadlineReminders(JSON.parse(reminders).map((r) => ({ ...r, at: new Date(r.at) })));
  }, [reminders, language]);

  const save = useCallback((updates) => savePreferences(updates)
    .catch((err) => logger.error('Error saving notices:', err)), [savePreferences]);

  // Only ids still listed are kept, so a problem that comes back is new again
  const markRead = useCallback((ids) => {
    // (the admin's notices may not have arrived yet: keep what was read of them)
    const pending = broadcasts ? [] : noticesRead.filter((id) => id.startsWith(BROADCAST_PREFIX));
    const next = [...notices.filter((n) => !n.unread || ids.includes(n.id)).map((n) => n.id), ...pending];
    if (next.length !== noticesRead.length || next.some((id) => !noticesRead.includes(id))) save({ noticesRead: next });
  }, [notices, noticesRead, broadcasts, save]);

  const markAllRead = useCallback(() => markRead(notices.map((n) => n.id)), [markRead, notices]);

  const dismiss = useCallback((id) => {
    const all = [...new Set([...noticesDismissed, id])];
    const finished = all.filter((x) => x.startsWith(LIVE_FINISHED_PREFIX));
    const old = finished.slice(0, -KEEP_FINISHED);
    save({ noticesDismissed: all.filter((x) => !old.includes(x)) });
  }, [noticesDismissed, save]);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((v) => !v), []);

  const openLive = useCallback(() => {
    markRead(notices.filter((n) => n.action.type === 'live').map((n) => n.id));
    setIsOpen(false);
    // Open too long: ask when it really ended instead of showing the timer
    if (isForgotten) setPostponedPromptId(null);
    else setIsLiveOpen(true);
  }, [markRead, notices, isForgotten, setPostponedPromptId]);
  const closeLive = useCallback(() => setIsLiveOpen(false), []);

  const follow = useCallback((notice) => {
    if (notice.action.type === 'live') {
      openLive();
      return;
    }
    markRead([notice.id]);
    setIsOpen(false);
    const { action } = notice;
    if (action.type === 'none') return;
    if (action.type === 'work') {
      const work = (works || []).find((w) => w.id === action.workId);
      if (work) onEditWork(work);
    } else if (action.type === 'shift') {
      const shift = (shifts || []).find((s) => s.id === action.shiftId);
      if (shift) onEditShift(shift);
    } else {
      navigate(action.type === 'post' ? blogLink(action.slug) : action.to);
    }
  }, [openLive, markRead, works, shifts, onEditWork, onEditShift, navigate, blogLink]);

  const value = useMemo(() => ({
    notices,
    // Counted once it lands on the bell
    unreadCount: notices.filter((n) => n.unread && n.id !== arriving?.id).length,
    arriving, landings, land,
    isOpen, open, close, toggle, follow, dismiss, markAllRead,
    isLiveOpen, openLive, closeLive,
  }), [notices, arriving, landings, land, isOpen, open, close, toggle, follow, dismiss, markAllRead, isLiveOpen, openLive, closeLive]);

  return <NoticesContext.Provider value={value}>{children}</NoticesContext.Provider>;
};
