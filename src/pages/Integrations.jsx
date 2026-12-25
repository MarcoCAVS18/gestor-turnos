// src/pages/Integrations.jsx

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Puzzle, Bell, Clock, Smartphone, Fingerprint } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BackLink from '../components/ui/BackLink';
import PageHeader from '../components/layout/PageHeader';
import Badge from '../components/ui/Badge';
import Switch from '../components/ui/Switch';
import ChipGroup from '../components/forms/fields/ChipGroup';
import IntegrationGroup from '../components/integrations/IntegrationGroup';
import IntegrationRow from '../components/integrations/IntegrationRow';
import CalendarFeedCard from '../components/integrations/CalendarFeedCard';
import InstallGuide from '../components/integrations/InstallGuide';
import { useThemeColors } from '../hooks/useThemeColors';
import { useAuth } from '../contexts/AuthContext';
import { useDataContext } from '../contexts/DataContext';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import {
  checkBiometricSupport,
  isBiometricEnabledOnDevice,
  registerBiometric,
  removeBiometricCredential,
} from '../services/biometricService';
import { db, functions } from '../services/firebase';
import {
  isNotificationSupported,
  checkNotificationPermission,
  requestNotificationPermission,
  sendLocalNotification,
} from '../services/native/nativeNotifications';
import {
  scheduleShiftReminders,
  cancelShiftReminders,
} from '../services/native/shiftReminderService';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import logger from '../utils/logger';

// Cloud Functions base URL - always use production URL
// Local emulator would be: http://localhost:5001/gestionturnos-7ec99/us-central1
// Local emulator in development (npm run dev), deployed functions otherwise —
// same pattern as stripeService/payslipService.
const PROJECT_ID = process.env.REACT_APP_FIREBASE_PROJECT_ID || 'gestionturnos-7ec99';
const FUNCTIONS_URL = process.env.REACT_APP_USE_EMULATOR === 'true'
  ? `http://localhost:5001/${PROJECT_ID}/us-central1`
  : `https://us-central1-${PROJECT_ID}.cloudfunctions.net`;

const Integrations = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  // Desde el hub móvil "Más" el back vuelve ahí; desde cualquier otro lado, a Ajustes
  const cameFromMore = location.state?.from === '/more';
  const colors = useThemeColors();
  const { currentUser } = useAuth();
  const { shifts, works } = useDataContext();

  const isNative = Capacitor.isNativePlatform();

  // Works as a map for quick lookup in scheduler
  const worksMap = useMemo(
    () => Object.fromEntries((works || []).map(w => [w.id, w])),
    [works]
  );

  // Integration states
  const [notifications, setNotifications] = useState({
    enabled: false,
    permission: 'default'
  });
  const [shiftReminders, setShiftReminders] = useState({
    enabled: false,
    minutesBefore: 15,
    loading: true,   // true while loading from Firestore
    scheduledCount: null,
  });
  const [calendarFeed, setCalendarFeed] = useState({
    loading: false,
    url: null,
    copied: false,
    error: null,
  });
  const [biometric, setBiometric] = useState({
    supported: null,
    enabled: false,
    loading: false,
  });

  // Check notification permission on mount and when tab becomes visible
  useEffect(() => {
    const checkPermissions = async () => {
      const permission = await checkNotificationPermission();
      setNotifications(prev => ({
        ...prev,
        permission,
        enabled: permission === 'granted'
      }));
    };

    checkPermissions();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') checkPermissions();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Load shift reminder preference from Firestore on mount
  useEffect(() => {
    if (!currentUser) return;
    const load = async () => {
      try {
        const snap = await getDoc(doc(db, 'users', currentUser.uid));
        if (snap.exists()) {
          const data = snap.data();
          setShiftReminders(prev => ({
            ...prev,
            enabled: data.shiftRemindersEnabled || false,
            minutesBefore: data.shiftReminderMinutes || 15,
            loading: false,
          }));
        } else {
          setShiftReminders(prev => ({ ...prev, loading: false }));
        }
      } catch (err) {
        logger.warn('[Integrations] Failed to load reminder preference:', err);
        setShiftReminders(prev => ({ ...prev, loading: false }));
      }
    };
    load();
  }, [currentUser]);

  // Auto-reschedule when shifts change (if reminders are enabled and on native)
  useEffect(() => {
    if (!shiftReminders.enabled || shiftReminders.loading || !isNative) return;
    scheduleShiftReminders(shifts, worksMap, shiftReminders.minutesBefore).then(({ scheduled }) => {
      setShiftReminders(prev => ({ ...prev, scheduledCount: scheduled }));
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shifts, shiftReminders.enabled, shiftReminders.minutesBefore, shiftReminders.loading]);

  // Check biometric support and load device state on mount
  useEffect(() => {
    checkBiometricSupport().then(supported => {
      setBiometric(prev => ({
        ...prev,
        supported,
        enabled: currentUser ? isBiometricEnabledOnDevice(currentUser.uid) : false,
      }));
    });
  }, [currentUser]);

  // Handle biometric toggle
  const handleBiometricToggle = async (value) => {
    setBiometric(prev => ({ ...prev, loading: true }));
    try {
      if (value) {
        await registerBiometric(currentUser.uid, currentUser.email);
        await updateDoc(doc(db, 'users', currentUser.uid), { biometricEnabled: true });
        setBiometric(prev => ({ ...prev, enabled: true, loading: false }));
        
        // Send MFA enrollment notification email
        try {
          const sendMFANotification = httpsCallable(functions, 'sendMFAEnrollmentNotification');
          await sendMFANotification({
            email: currentUser.email,
            displayName: currentUser.displayName || currentUser.email,
            language: i18n.language
          });
        } catch (emailErr) {
          // Silently fail - don't block UX if email fails
          logger.warn('Failed to send MFA notification email:', emailErr);
        }
      } else {
        removeBiometricCredential(currentUser.uid);
        await updateDoc(doc(db, 'users', currentUser.uid), { biometricEnabled: false });
        setBiometric(prev => ({ ...prev, enabled: false, loading: false }));
      }
    } catch (err) {
      logger.error('Biometric toggle error:', err);
      setBiometric(prev => ({ ...prev, loading: false }));
    }
  };

  // Get Firebase auth token
  const getAuthToken = useCallback(async () => {
    if (!currentUser) return null;
    return await currentUser.getIdToken();
  }, [currentUser]);

  // Handle notification toggle
  const handleNotificationToggle = async (value) => {
    if (!isNotificationSupported()) return;

    if (value) {
      const permission = await requestNotificationPermission();
      setNotifications({ enabled: permission === 'granted', permission });
      if (permission === 'granted') {
        await sendLocalNotification(
          t('integrations.notifications.enabledTitle'),
          t('integrations.notifications.enabledMessage')
        );
      }
    } else {
      setNotifications(prev => ({ ...prev, enabled: false }));
    }
  };

  // Handle shift reminders toggle — persists to Firestore + schedules/cancels
  const handleShiftRemindersToggle = async (value) => {
    if (!currentUser) return;

    // If enabling but notifications not granted, request first
    if (value && !notifications.enabled) {
      const permission = await requestNotificationPermission();
      setNotifications({ enabled: permission === 'granted', permission });
      if (permission !== 'granted') return;
    }

    setShiftReminders(prev => ({ ...prev, enabled: value, scheduledCount: null }));

    try {
      await updateDoc(doc(db, 'users', currentUser.uid), { shiftRemindersEnabled: value });
    } catch (err) {
      logger.warn('[Integrations] Failed to save reminder preference:', err);
    }

    if (value && isNative) {
      const { scheduled } = await scheduleShiftReminders(shifts, worksMap, shiftReminders.minutesBefore);
      setShiftReminders(prev => ({ ...prev, scheduledCount: scheduled }));
    } else if (!value) {
      await cancelShiftReminders();
      setShiftReminders(prev => ({ ...prev, scheduledCount: null }));
    }
  };

  // Handle minutes change — persists + reschedules if active
  const handleMinutesChange = async (minutes) => {
    setShiftReminders(prev => ({ ...prev, minutesBefore: minutes, scheduledCount: null }));

    try {
      await updateDoc(doc(db, 'users', currentUser.uid), { shiftReminderMinutes: minutes });
    } catch (err) {
      logger.warn('[Integrations] Failed to save reminder minutes:', err);
    }

    if (shiftReminders.enabled && isNative) {
      const { scheduled } = await scheduleShiftReminders(shifts, worksMap, minutes);
      setShiftReminders(prev => ({ ...prev, scheduledCount: scheduled }));
    }
  };

  // Get or create calendar subscription URL and open in the appropriate calendar app
  const handleSubscribeCalendar = async () => {
    try {
      setCalendarFeed(prev => ({ ...prev, loading: true, error: null }));

      const token = await getAuthToken();
      if (!token) throw new Error('Not authenticated');

      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const response = await fetch(`${FUNCTIONS_URL}/getCalendarToken`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ timezone }),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => response.status);
        throw new Error(`Server error: ${errText}`);
      }

      const { url } = await response.json();
      setCalendarFeed(prev => ({ ...prev, loading: false, url }));

      const webcalUrl = url.replace('https://', 'webcal://');
      const platform = Capacitor.getPlatform(); // 'ios' | 'android' | 'web'

      if (platform === 'ios') {
        // Native iOS: navigate to webcal:// — WKWebView passes custom URL schemes to iOS,
        // which opens the Calendar app. window.open('_system') is Cordova-only, broken in Capacitor.
        window.location.href = webcalUrl;
      } else if (platform === 'android') {
        // Native Android: open Google Calendar subscription via in-app browser (Browser.open).
        // window.open('_system') does NOT work in Capacitor — use @capacitor/browser instead.
        const googleCalUrl = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcalUrl)}`;
        await Browser.open({ url: googleCalUrl });
      } else {
        // Web: detect iOS Safari by user agent (webcal:// works natively)
        const isIOSSafari = /iPad|iPhone|iPod/.test(navigator.userAgent);
        if (isIOSSafari) {
          window.location.href = webcalUrl;
        } else {
          const googleCalUrl = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcalUrl)}`;
          window.open(googleCalUrl, '_blank');
        }
      }
    } catch (error) {
      logger.error('Error subscribing to calendar:', error);
      setCalendarFeed(prev => ({ ...prev, loading: false, error: error.message }));
    }
  };

  // Copy the webcal:// URL to clipboard (for other calendar apps)
  const handleCopyLink = async () => {
    if (!calendarFeed.url) return;
    const webcalUrl = calendarFeed.url.replace('https://', 'webcal://');
    await navigator.clipboard.writeText(webcalUrl);
    setCalendarFeed(prev => ({ ...prev, copied: true }));
    setTimeout(() => setCalendarFeed(prev => ({ ...prev, copied: false })), 2000);
  };

  const reminderOptions = [5, 10, 15, 30, 60].map((m) => ({
    value: m,
    label: m === 60 ? t('integrations.reminders.hour') : t('integrations.reminders.minutes', { count: m }),
  }));
  const notificationsBlocked = notifications.permission === 'denied';

  return (
    <div className="px-4 py-6 space-y-6">
      <Helmet>
        <title>{`${t('nav.integrations')} - Orary`}</title>
        <meta name="description" content={t('meta.integrations')} />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <BackLink to={cameFromMore ? '/more' : '/settings'}>
        {cameFromMore ? t('common.back') : t('integrations.backToSettings')}
      </BackLink>

      <PageHeader
        title={t('nav.integrations')}
        subtitle={t('integrations.subtitle')}
        icon={Puzzle}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-6">
          <IntegrationGroup title={t('integrations.groups.notifications')}>
            <IntegrationRow
              icon={Bell}
              color={colors.primary}
              title={t('integrations.notifications.title')}
              description={notificationsBlocked
                ? <span className="text-amber-600 dark:text-amber-400">{t('integrations.notifications.blockedHelp')}</span>
                : t('integrations.notifications.description')}
              control={(
                <Switch
                  checked={notifications.enabled}
                  onChange={handleNotificationToggle}
                  label={t('integrations.notifications.title')}
                  disabled={notificationsBlocked}
                />
              )}
            />
            <IntegrationRow
              icon={Clock}
              color="#F59E0B"
              title={t('integrations.reminders.title')}
              description={(
                <>
                  {t('integrations.reminders.description')}
                  {!isNative && (
                    <span className="mt-1 flex items-center gap-1.5 text-xs text-gray-400">
                      <Smartphone size={12} /> {t('integrations.reminders.nativeOnly')}
                    </span>
                  )}
                </>
              )}
              control={(
                <Switch
                  checked={shiftReminders.enabled}
                  onChange={handleShiftRemindersToggle}
                  label={t('integrations.reminders.title')}
                  disabled={shiftReminders.loading}
                />
              )}
            >
              {shiftReminders.enabled && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{t('integrations.reminders.remindMe')}</p>
                  <ChipGroup
                    options={reminderOptions}
                    value={shiftReminders.minutesBefore}
                    onChange={handleMinutesChange}
                    ariaLabel={t('integrations.reminders.remindMe')}
                  />
                  {isNative && shiftReminders.scheduledCount !== null && (
                    <p className="text-xs text-green-600 dark:text-green-400">
                      {shiftReminders.scheduledCount === 0
                        ? t('integrations.reminders.noUpcoming')
                        : t('integrations.reminders.scheduled', { count: shiftReminders.scheduledCount })}
                    </p>
                  )}
                </div>
              )}
            </IntegrationRow>
          </IntegrationGroup>

          <IntegrationGroup title={t('integrations.groups.security')}>
            <IntegrationRow
              icon={Fingerprint}
              color="#6366F1"
              title={t('integrations.biometric.title')}
              description={biometric.supported === false
                ? <span className="text-amber-600 dark:text-amber-400">{t('integrations.biometric.notSupported')}</span>
                : t('integrations.biometric.description')}
              control={biometric.supported === false ? null : (
                <Switch
                  checked={biometric.enabled}
                  onChange={handleBiometricToggle}
                  label={t('integrations.biometric.title')}
                  disabled={biometric.loading || biometric.supported === null}
                />
              )}
            />
          </IntegrationGroup>

          {!isNative && (
            <IntegrationGroup title={t('integrations.groups.app')}>
              <IntegrationRow
                icon={Smartphone}
                color="#10B981"
                title={t('integrations.mobile.title')}
                description={t('integrations.mobile.description')}
                control={<Badge variant="primary" size="xs" rounded className="whitespace-nowrap">{t('integrations.status.soon')}</Badge>}
              />
            </IntegrationGroup>
          )}
        </div>

        <div className="space-y-6">
          <CalendarFeedCard feed={calendarFeed} onSubscribe={handleSubscribeCalendar} onCopy={handleCopyLink} />
          {!isNative && <InstallGuide />}
        </div>
      </div>
    </div>
  );
};

export default Integrations;
