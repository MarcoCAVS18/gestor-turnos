// src/contexts/LiveModeContext.jsx
// Context for managing Live Mode state

import React, { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { useDataContext } from './DataContext';
import { useConfigContext } from './ConfigContext';
import { usePremium } from './PremiumContext';
import * as liveSessionService from '../services/liveSessionService';
import * as firebaseService from '../services/firebaseService';
import * as premiumService from '../services/premiumService';
import { requestNotificationPermission, sendLocalNotification } from '../services/native/nativeNotifications';
import {
  startLiveActivity,
  updateLiveActivity,
  endLiveActivity,
} from '../services/native/liveActivityService';
import { syncForgottenReminder } from '../services/native/liveForgottenReminder';
import { Capacitor } from '@capacitor/core';
import logger from '../utils/logger';
import { AppError, userErrorMessage } from '../utils/userError';
import { useTranslation } from 'react-i18next';
import { isHoliday, useHolidaysVersion } from '../services/holidayService';
import { formatCurrencyPrecise } from '../utils/currency';

const LiveModeContext = createContext();

export const useLiveModeContext = () => {
  return useContext(LiveModeContext);
};

// Constants for notifications and auto-close
const NOTIFICATION_HOURS = 12;
const NOTIFICATION_MS = NOTIFICATION_HOURS * 60 * 60 * 1000;
// A session open this long (wall clock, pauses included) was almost certainly
// forgotten. The app asks when the shift really ended instead of saving the
// whole span (it used to auto-close at 24 h and save a 24-hour shift).
export const FORGOTTEN_SESSION_HOURS = 14;
const FORGOTTEN_SESSION_MS = FORGOTTEN_SESSION_HOURS * 60 * 60 * 1000;
export const MAX_SHIFT_MS = 24 * 60 * 60 * 1000;
// Shifts store HH:MM, so a session under a minute has start == end. It is
// discarded instead of being saved as an empty (or, before, a 24-hour) shift.
export const MIN_SAVED_SHIFT_MS = 60 * 1000;

export const LiveModeProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const { works } = useDataContext();
  const { t } = useTranslation();
  const { shiftRanges, primaryColor, holidayCountry, holidayRegion, useAutoHolidays } = useConfigContext();
  const [isForgotten, setIsForgotten] = useState(false);
  // Session whose "when did you finish?" prompt was put off (LiveModeForgottenModal)
  const [postponedPromptId, setPostponedPromptId] = useState(null);

  // Public-holiday rate, same rule as calculatePayment (holiday beats weekend)
  const holidaysVersion = useHolidaysVersion(Boolean(useAutoHolidays && holidayCountry));
  const isHolidayDate = useCallback(
    (date) => !!(useAutoHolidays && holidayCountry && isHoliday(date, holidayCountry, holidayRegion)),
    // holidaysVersion: recheck once date-holidays has loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [useAutoHolidays, holidayCountry, holidayRegion, holidaysVersion]
  );

  // State
  const [liveSession, setLiveSession] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentEarnings, setCurrentEarnings] = useState(0);
  const [currentRate, setCurrentRate] = useState(0);
  const [rateType, setRateType] = useState('day');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Premium/Usage state
  const [liveModeUsage, setLiveModeUsage] = useState({
    monthlyCount: 0,
    remaining: premiumService.LIVE_MODE_FREE_LIMIT,
    isPremium: false,
  });

  // Premium from PremiumContext, which follows the user document live and
  // also works offline (Firestore cache). The usage check below is a one-off
  // read that fails without a connection, which used to show Premium users the
  // free 5-session limit while offline.
  const { isPremium: subscriptionIsPremium } = usePremium();
  const effectiveUsage = useMemo(
    () => (subscriptionIsPremium && !liveModeUsage.isPremium ? { ...liveModeUsage, isPremium: true } : liveModeUsage),
    [liveModeUsage, subscriptionIsPremium]
  );

  // Refs
  const timerRef = useRef(null);
  const notificationSentRef = useRef(false);
  const lastLAUpdateRef = useRef(0); // timestamp of last Live Activity earnings push

  // Derived state
  const isActive = liveSession?.status === 'active';
  const isPaused = liveSession?.status === 'paused';

  // Memoize selectedWork so it only changes when works data or workId actually changes.
  // Without useMemo, works.find() returns a new object reference on every render,
  // causing calculateEarnings to get a new ref → timer useEffect re-runs → interval resets.
  const selectedWork = useMemo(
    () => works?.find(w => w.id === liveSession?.workId) || null,
    [works, liveSession?.workId]
  );

  // Ref for works — lets startSession always read the latest works without adding
  // works to its useCallback deps (which would create a new fn ref on every works update).
  const worksRef = useRef(works);
  worksRef.current = works;

  // Calculate current rate based on time
  const calculateCurrentRate = useCallback(() => {
    if (!selectedWork?.rates) return { rate: 0, type: 'day' };

    const now = new Date();
    const dayOfWeek = now.getDay();
    const currentHour = now.getHours();

    const ranges = shiftRanges || {
      dayStart: 6,
      dayEnd: 14,
      afternoonStart: 14,
      afternoonEnd: 20,
      nightStart: 20,
    };

    let rate;
    let type;

    if (selectedWork.rates.holidays && isHolidayDate(now)) {
      rate = selectedWork.rates.holidays;
      type = 'holiday';
    } else if (dayOfWeek === 0) {
      rate = selectedWork.rates.sunday || 0;
      type = 'sunday';
    } else if (dayOfWeek === 6) {
      rate = selectedWork.rates.saturday || 0;
      type = 'saturday';
    } else if (currentHour >= ranges.dayStart && currentHour < ranges.dayEnd) {
      rate = selectedWork.rates.day || 0;
      type = 'day';
    } else if (currentHour >= ranges.afternoonStart && currentHour < ranges.afternoonEnd) {
      rate = selectedWork.rates.afternoon || 0;
      type = 'afternoon';
    } else {
      rate = selectedWork.rates.night || 0;
      type = 'night';
    }

    return { rate, type };
  }, [selectedWork, shiftRanges, isHolidayDate]);

  // Calculate earnings by walking from startedAt → `until` (now by default), applying the correct
  // rate for each time segment (day / afternoon / night / saturday / sunday).
  // Pauses are handled by scaling with (elapsedActive / totalSpan).
  const calculateEarnings = useCallback((until = new Date()) => {
    if (!selectedWork?.rates || !liveSession?.startedAt) return 0;

    const startTime = liveSession.startedAt instanceof Date
      ? liveSession.startedAt
      : new Date(liveSession.startedAt);

    if (startTime >= until) return 0;

    const ranges = shiftRanges || {
      dayStart: 6, dayEnd: 14,
      afternoonStart: 14, afternoonEnd: 20,
    };

    // Rate boundary hours within a weekday
    const rateHours = [ranges.dayStart, ranges.dayEnd, ranges.afternoonStart, ranges.afternoonEnd];

    // Walk through the clock from startedAt to `until`, segment by segment
    let grossEarnings = 0;
    let current = new Date(startTime);

    while (current < until) {
      const dayOfWeek = current.getDay();
      const h = current.getHours();
      const holidayRate = selectedWork.rates.holidays && isHolidayDate(current) ? selectedWork.rates.holidays : 0;

      // Next rate boundary
      let nextBoundary = new Date(current);
      if (holidayRate || dayOfWeek === 0 || dayOfWeek === 6) {
        // Weekend: flat rate all day, boundary is midnight
        nextBoundary.setHours(24, 0, 0, 0);
      } else {
        const nextHour = rateHours.find(rh => rh > h);
        if (nextHour !== undefined) {
          nextBoundary.setHours(nextHour, 0, 0, 0);
        } else {
          nextBoundary.setHours(24, 0, 0, 0);
        }
      }

      const segmentEnd = nextBoundary < until ? nextBoundary : until;
      const segmentHours = (segmentEnd.getTime() - current.getTime()) / (1000 * 60 * 60);

      let rate = 0;
      if (holidayRate) rate = holidayRate;
      else if (dayOfWeek === 0) rate = selectedWork.rates.sunday || 0;
      else if (dayOfWeek === 6) rate = selectedWork.rates.saturday || 0;
      else if (h >= ranges.dayStart && h < ranges.dayEnd) rate = selectedWork.rates.day || 0;
      else if (h >= ranges.afternoonStart && h < ranges.afternoonEnd) rate = selectedWork.rates.afternoon || 0;
      else rate = selectedWork.rates.night || 0;

      grossEarnings += segmentHours * rate;
      current = new Date(segmentEnd.getTime());
    }

    // Scale by active fraction to account for pauses (proportional approximation)
    const totalSpanMs = until.getTime() - startTime.getTime();
    const elapsedActiveMs = liveSessionService.calculateElapsedTime(liveSession, until);
    if (totalSpanMs > 0 && elapsedActiveMs < totalSpanMs) {
      grossEarnings *= elapsedActiveMs / totalSpanMs;
    }

    return Math.max(0, grossEarnings);
  }, [selectedWork, liveSession, shiftRanges, isHolidayDate]);

  // Request notification permission (native + web via nativeNotifications wrapper)
  const requestNotificationPermissionFn = useCallback(async () => {
    await requestNotificationPermission();
  }, []);

  // Send notification (native + web via nativeNotifications wrapper)
  const sendNotification = useCallback(async (title, body) => {
    return await sendLocalNotification(title, body);
  }, []);

  // Timer logic
  useEffect(() => {
    // Clear timer if no session, completed, or PAUSED
    if (!liveSession || liveSession.status === 'completed' || liveSession.status === 'paused') {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      if (!liveSession || liveSession.status === 'completed') setIsForgotten(false);

      // If paused, still calculate the frozen elapsed time once
      if (liveSession?.status === 'paused') {
        const started = liveSession.startedAt instanceof Date ? liveSession.startedAt : new Date(liveSession.startedAt);
        setIsForgotten(Date.now() - started.getTime() >= FORGOTTEN_SESSION_MS);
        const elapsed = liveSessionService.calculateElapsedTime(liveSession);
        setElapsedTime(elapsed);

        const { rate, type } = calculateCurrentRate();
        setCurrentRate(rate);
        setRateType(type);

        const earnings = calculateEarnings();
        setCurrentEarnings(earnings);
      }
      return;
    }

    const updateTimer = () => {
      const elapsed = liveSessionService.calculateElapsedTime(liveSession);
      setElapsedTime(elapsed);

      const { rate, type } = calculateCurrentRate();
      setCurrentRate(rate);
      setRateType(type);

      const earnings = calculateEarnings();
      setCurrentEarnings(earnings);

      // Push earnings to Live Activity every ~30 s (non-critical, fire-and-forget)
      const nowTs = Date.now();
      if (nowTs - lastLAUpdateRef.current >= 30_000) {
        lastLAUpdateRef.current = nowTs;
        updateLiveActivity({
          totalPausedSeconds: Math.floor((liveSession.totalPauseDuration || 0) / 1000),
          pausedSince: null,
          earningsFormatted: formatCurrencyPrecise(earnings),
          isPaused: false,
        }).catch(() => {});
      }

      // Check for 12h notification
      if (elapsed >= NOTIFICATION_MS && !notificationSentRef.current) {
        notificationSentRef.current = true;
        // On the phone it was scheduled when the session started (see below)
        if (!Capacitor.isNativePlatform()) {
          sendNotification(
            t('liveMode.notifications.forgotTitle'),
            t('liveMode.notifications.forgotBody', { hours: NOTIFICATION_HOURS })
          );
        }
      }

      // Forgotten session: ask for the real end time (LiveModeForgottenModal)
      const started = liveSession.startedAt instanceof Date ? liveSession.startedAt : new Date(liveSession.startedAt);
      setIsForgotten(nowTs - started.getTime() >= FORGOTTEN_SESSION_MS);
    };

    // Initial update
    updateTimer();

    // Set up interval (update every second) - ONLY when active
    timerRef.current = setInterval(updateTimer, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [liveSession, calculateCurrentRate, calculateEarnings, sendNotification, t]);

  // Phone reminder for a session left running: due when the worked time (pauses
  // out) reaches the limit. Moved on resume, removed on pause or finish.
  useEffect(() => {
    const running = liveSession?.status === 'active';
    const at = running
      ? new Date(Date.now() + NOTIFICATION_MS - liveSessionService.calculateElapsedTime(liveSession))
      : null;
    syncForgottenReminder(at, NOTIFICATION_HOURS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveSession?.id, liveSession?.status, liveSession?.totalPauseDuration]);

  // Subscribe to live session changes
  useEffect(() => {
    if (!currentUser?.uid) {
      setLiveSession(null);
      return;
    }

    const unsubscribe = liveSessionService.subscribeToLiveSession(
      currentUser.uid,
      (session) => {
        setLiveSession(session);
        if (session) {
          notificationSentRef.current = false;
        }
      }
    );

    return () => unsubscribe();
  }, [currentUser?.uid]);

  // Load Live Mode usage - exposed as refreshable callback
  const refreshLiveModeUsage = useCallback(async () => {
    if (!currentUser?.uid) {
      setLiveModeUsage({
        monthlyCount: 0,
        remaining: premiumService.LIVE_MODE_FREE_LIMIT,
        isPremium: false,
      });
      return;
    }

    try {
      const result = await premiumService.canUseLiveMode(currentUser.uid);
      setLiveModeUsage({
        monthlyCount: result.monthlyCount || 0,
        remaining: result.remaining,
        isPremium: result.isPremium,
      });
    } catch (err) {
      logger.error('Error loading Live Mode usage:', err);
    }
  }, [currentUser?.uid]);

  // Load Live Mode usage on mount / user change
  useEffect(() => {
    refreshLiveModeUsage();
  }, [refreshLiveModeUsage]);

  // Start a new live session
  const startSession = useCallback(async (workId) => {
    if (!currentUser?.uid) throw new Error('User not authenticated');
    if (!workId) throw new Error('Work ID is required');

    setLoading(true);
    setError(null);

    try {
      // Use cached liveModeUsage instead of fetching again
      const canUse = effectiveUsage.isPremium || effectiveUsage.remaining > 0;

      if (!canUse) {
        const limitError = new AppError('liveMode.limitReached', { params: { limit: premiumService.LIVE_MODE_FREE_LIMIT } });
        setError(userErrorMessage(limitError, t));
        throw limitError;
      }

      await requestNotificationPermissionFn();
      const session = await liveSessionService.createLiveSession(currentUser.uid, workId);
      setLiveSession(session);

      // Start Live Activity on iOS (non-critical, fire-and-forget)
      const work = worksRef.current?.find(w => w.id === workId);
      if (work) {
        const sessionStart = session.startedAt instanceof Date
          ? session.startedAt
          : new Date(session.startedAt);
        startLiveActivity({
          workName: work.name,
          workColor: work.color || '#EC4899',
          themeColor: primaryColor || '#EC4899',
          sessionStart,
        }).catch(() => {});
      }

      // Increment usage for free users
      if (!effectiveUsage.isPremium) {
        await premiumService.incrementLiveModeUsage(currentUser.uid);
        setLiveModeUsage({
          monthlyCount: liveModeUsage.monthlyCount + 1,
          remaining: Math.max(0, liveModeUsage.remaining - 1),
          isPremium: false,
        });
      }

      return session;
    } catch (err) {
      // Don't persist "already active" errors in global state — the modal
      // handles them silently by closing; persisting would bleed into the UI.
      if (err.code !== liveSessionService.LIVE_ALREADY_ACTIVE) {
        setError(userErrorMessage(err, t));
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentUser?.uid, requestNotificationPermissionFn, liveModeUsage, effectiveUsage, primaryColor, t]);

  // Pause the current session
  const pauseSession = useCallback(async () => {
    if (!liveSession?.id) throw new Error('No active session');

    setLoading(true);
    setError(null);

    // Optimistic update - immediately update local state
    const pausedAt = new Date();
    setLiveSession(prev => ({
      ...prev,
      status: 'paused',
      pausedAt: pausedAt,
    }));

    try {
      await liveSessionService.pauseLiveSession(liveSession.id);
      // Notify Live Activity of pause immediately
      updateLiveActivity({
        totalPausedSeconds: Math.floor((liveSession.totalPauseDuration || 0) / 1000),
        pausedSince: pausedAt,
        earningsFormatted: formatCurrencyPrecise(currentEarnings),
        isPaused: true,
      }).catch(() => {});
    } catch (err) {
      // Revert optimistic update on error
      setLiveSession(prev => ({
        ...prev,
        status: 'active',
        pausedAt: null,
      }));
      setError(userErrorMessage(err, t));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [liveSession?.id, liveSession?.totalPauseDuration, currentEarnings, t]);

  // Resume the current session
  const resumeSession = useCallback(async () => {
    if (!liveSession?.id) throw new Error('No active session');

    setLoading(true);
    setError(null);

    // Calculate current pause duration before optimistic update
    let totalPauseDuration = liveSession.totalPauseDuration || 0;
    if (liveSession.pausedAt) {
      const pauseStart = liveSession.pausedAt instanceof Date
        ? liveSession.pausedAt
        : new Date(liveSession.pausedAt);
      const currentPauseDuration = Date.now() - pauseStart.getTime();
      totalPauseDuration += currentPauseDuration;
    }

    // Save previous state for rollback
    const prevSession = { ...liveSession };

    // Optimistic update - immediately update local state
    setLiveSession(prev => ({
      ...prev,
      status: 'active',
      pausedAt: null,
      totalPauseDuration: totalPauseDuration,
    }));

    try {
      await liveSessionService.resumeLiveSession(liveSession.id, totalPauseDuration);
      // Notify Live Activity of resume immediately
      updateLiveActivity({
        totalPausedSeconds: Math.floor(totalPauseDuration / 1000),
        pausedSince: null,
        earningsFormatted: formatCurrencyPrecise(currentEarnings),
        isPaused: false,
      }).catch(() => {});
    } catch (err) {
      // Revert optimistic update on error
      setLiveSession(prevSession);
      setError(userErrorMessage(err, t));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [liveSession, currentEarnings, t]);

  // Helper function to safely convert any timestamp format to Date
  const toLocalDate = (timestamp) => {
    if (!timestamp) return new Date();

    // Already a Date
    if (timestamp instanceof Date) return timestamp;

    // Firestore Timestamp object (has toDate method)
    if (typeof timestamp.toDate === 'function') return timestamp.toDate();

    // Firestore Timestamp-like object (has seconds property)
    if (timestamp.seconds !== undefined) {
      return new Date(timestamp.seconds * 1000 + (timestamp.nanoseconds || 0) / 1000000);
    }

    // ISO string or other parseable format
    if (typeof timestamp === 'string' || typeof timestamp === 'number') {
      return new Date(timestamp);
    }

    logger.warn('Unknown timestamp format:', timestamp);
    return new Date();
  };

  // Finish the current session and create a shift
  // smokoMinutesToDeduct: number of minutes to deduct for smoko (0 if not applicable)
  // endAt (optional): when the shift really ended, for sessions the user forgot
  // to stop. Defaults to now.
  const finishSession = useCallback(async (smokoMinutesToDeduct = 0, endAt = null) => {
    if (!liveSession?.id) throw new Error('No active session');
    if (!currentUser?.uid) throw new Error('User not authenticated');

    setLoading(true);
    setError(null);

    try {
      // Calculate final values - use helper for robust timestamp conversion
      const startTime = toLocalDate(liveSession.startedAt);
      const endTime = endAt ? new Date(endAt) : new Date();
      if (endTime <= startTime || endTime.getTime() - startTime.getTime() > MAX_SHIFT_MS) {
        throw new Error(t('liveMode.forgotten.invalid'));
      }

      // Calculate final pause duration (only the part of an open pause that
      // falls before the chosen end time)
      let finalPauseDuration = liveSession.totalPauseDuration || 0;
      if (liveSession.status === 'paused' && liveSession.pausedAt) {
        const pauseStart = toLocalDate(liveSession.pausedAt);
        finalPauseDuration += Math.max(0, endTime.getTime() - pauseStart.getTime());
      }

      // Format times (using local timezone, not UTC)
      const formatTime = (date) => {
        return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
      };

      const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      const startDate = formatDate(startTime);
      const endDate = formatDate(endTime);

      const activeMs = endTime.getTime() - startTime.getTime() - finalPauseDuration;
      if (activeMs < MIN_SAVED_SHIFT_MS || (startDate === endDate && formatTime(startTime) === formatTime(endTime))) {
        await liveSessionService.deleteLiveSession(liveSession.id);
        endLiveActivity().catch(() => {});
        setLiveSession(null);
        setElapsedTime(0);
        setCurrentEarnings(0);
        return { saved: false, reason: 'too-short' };
      }
      // Time spent paused is not work time. The shift stores wall-clock start
      // and end, so the pause total is saved alongside and deducted in
      // calculatePayment (the live counter already excluded it).
      const pausedMinutes = Math.round(finalPauseDuration / 60000);
      const crossesMidnight = startDate !== endDate;

      // Create shift data
      const shiftData = {
        workId: liveSession.workId,
        date: startDate,
        startDate: startDate,
        endDate: endDate,
        startTime: formatTime(startTime),
        endTime: formatTime(endTime),
        crossesMidnight,
        isLive: true,
        liveSessionId: liveSession.id,
        // Smoko/break deduction
        hadBreak: smokoMinutesToDeduct > 0,
        breakMinutes: smokoMinutesToDeduct > 0 ? smokoMinutesToDeduct : 0,
        ...(pausedMinutes > 0 ? { pausedMinutes } : {}),
      };

      // Add the shift
      await firebaseService.addShift(currentUser.uid, shiftData, false);

      // Complete the live session
      await liveSessionService.completeLiveSession(liveSession.id, finalPauseDuration, currentUser.uid);

      // End Live Activity
      endLiveActivity().catch(() => {});

      // Reset state
      setLiveSession(null);
      setElapsedTime(0);
      setCurrentEarnings(0);
      return { saved: true };
    } catch (err) {
      setError(userErrorMessage(err, t));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [liveSession, currentUser?.uid, t]);

  // Cancel session without saving
  const cancelSession = useCallback(async () => {
    if (!liveSession?.id) throw new Error('No active session');

    setLoading(true);
    setError(null);

    try {
      await liveSessionService.deleteLiveSession(liveSession.id);
      // End Live Activity
      endLiveActivity().catch(() => {});
      setLiveSession(null);
      setElapsedTime(0);
      setCurrentEarnings(0);
    } catch (err) {
      setError(userErrorMessage(err, t));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [liveSession?.id, t]);

  // Format elapsed time
  const formattedTime = liveSessionService.formatElapsedTime(elapsedTime);

  // Format earnings
  const formattedEarnings = formatCurrencyPrecise(currentEarnings);

  const value = {
    // State
    liveSession,
    isActive: !!liveSession && (isActive || isPaused),
    isPaused,
    elapsedTime,
    currentEarnings,
    currentRate,
    rateType,
    loading,
    error,
    selectedWork,
    isForgotten,
    postponedPromptId,
    setPostponedPromptId,
    // Past the hours at which the reminder is sent: the notices say so too
    isLongRunning: !!liveSession && (isForgotten || elapsedTime >= NOTIFICATION_MS),

    // Formatted values
    formattedTime,
    formattedEarnings,

    // Premium/Usage state
    liveModeUsage: effectiveUsage,
    liveModeLimit: premiumService.LIVE_MODE_FREE_LIMIT,

    // Actions
    startSession,
    pauseSession,
    resumeSession,
    finishSession,
    cancelSession,

    // Utilities
    estimateEarnings: calculateEarnings,
    requestNotificationPermission: requestNotificationPermissionFn,
    refreshLiveModeUsage,
  };

  return (
    <LiveModeContext.Provider value={value}>
      {children}
    </LiveModeContext.Provider>
  );
};

export default LiveModeProvider;
