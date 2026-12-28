// src/contexts/ConfigContext.jsx

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { usePremium } from './PremiumContext';
import * as firebaseService from '../services/firebaseService';
import { generateColorVariations } from '../utils/colorUtils';
import { DELIVERY_PLATFORMS_AUSTRALIA } from '../constants/delivery';
import logger from '../utils/logger';
import { toSupportedLanguage } from '../utils/language';
import i18n from '../i18n';
import { resolveCurrency } from '../constants/currencies';
import { setCurrencyFormat } from '../utils/currency';
import { getLocaleFromI18n } from '../utils/locale';

const ConfigContext = createContext();

export const useConfigContext = () => {
  return useContext(ConfigContext);
};

// Read cached value from localStorage (sync, no flash)
const getCachedValue = (key, fallback) => {
  try {
    const cached = localStorage.getItem(key);
    return cached ? JSON.parse(cached) : fallback;
  } catch {
    return fallback;
  }
};

export const ConfigProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const { isPremium, loading: premiumLoading } = usePremium();

  // Personalization preference and configuration states
  const [loading, setLoading] = useState(true);
  const [primaryColor, setPrimaryColor] = useState(() => getCachedValue('orary_primaryColor', '#EC4899'));
  const [language, setLanguage] = useState(() => getCachedValue('orary_language', 'en'));
  const [defaultDiscount, setDefaultDiscount] = useState(15);
  const [taxesPerWork, setTaxesPerWork] = useState({});
  const [weeklyHoursGoal, setWeeklyHoursGoal] = useState(null);
  const [deliveryEnabled, setDeliveryEnabled] = useState(false);
  const [smokoEnabled, setSmokoEnabled] = useState(false);
  const [smokoMinutes, setSmokoMinutes] = useState(30);
  const [dailyReminderEnabled, setDailyReminderEnabled] = useState(false);
  const [dailyReminderTime, setDailyReminderTime] = useState('19:00');
  const [themeMode, setThemeMode] = useState(() => getCachedValue('orary_themeMode', 'light'));
  const [deliveryPlatforms, setDeliveryPlatforms] = useState(DELIVERY_PLATFORMS_AUSTRALIA);
  const [defaultDeliveryPlatform, setDefaultDeliveryPlatform] = useState(null);
  const [shiftRanges, setShiftRanges] = useState({
    dayStart: 6,
    dayEnd: 14,
    afternoonStart: 14,
    afternoonEnd: 20,
    nightStart: 20
  });
  const [holidayCountry, setHolidayCountry] = useState(null);
  const [holidayRegion, setHolidayRegion] = useState(null);
  const [useAutoHolidays, setUseAutoHolidays] = useState(false);
  const [australia88VisaYear, setAustralia88VisaYear] = useState(1);
  const [australia88ManualDays, setAustralia88ManualDays] = useState(0);
  // ISO date string (YYYY-MM-DD) — set the moment the user declares Year 2, so
  // shifts can be split into "before"/"after" for separate Year 1/Year 2 totals.
  // null while still in Year 1 (or if the user has never declared Year 2).
  const [australia88Year2StartDate, setAustralia88Year2StartDate] = useState(null);
  // 'new' (120 days, default) or 'transitional' (88 days, lodging by 28 Feb 2027)
  const [australia88SecondVisaRule, setAustralia88SecondVisaRule] = useState('new');
  // Product news emails (Admin announcements). Opt-out: false = unsubscribed
  const [emailAnnouncements, setEmailAnnouncements] = useState(true);
  // Notices behind the bell: ids already read / dismissed (services/notices.js),
  // and whether their deadlines are also reminded on the phone
  const [noticesRead, setNoticesRead] = useState([]);
  const [noticesDismissed, setNoticesDismissed] = useState([]);
  const [deadlineReminders, setDeadlineReminders] = useState(false);
  // Working Holiday visa subclass: '417' | '462' | null (not chosen yet)
  const [australia88Subclass, setAustralia88Subclass] = useState(null);
  // ISO 4217 code chosen in Settings; null = the currency of holidayCountry
  const [currencyCode, setCurrencyCode] = useState(null);

  // Load the user's configuration. The device's Firestore cache answers first
  // (no network, so returning users get the app right away); the server copy
  // follows and replaces it. A first sign-in on a device waits for the server.
  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return undefined;
    }
    let cancelled = false;

    const applySettings = (settings) => {
      if (cancelled || !settings) return;
      setPrimaryColor(settings.primaryColor);
      const lang = toSupportedLanguage(settings.language);
      setLanguage(lang);
      if (i18n.language !== lang) i18n.changeLanguage(lang);
      setDefaultDiscount(settings.defaultDiscount);
      setTaxesPerWork(settings.taxesPerWork || {});
      setWeeklyHoursGoal(settings.weeklyHoursGoal);
      setDeliveryEnabled(settings.deliveryEnabled);
      setSmokoEnabled(settings.smokoEnabled || false);
      setSmokoMinutes(settings.smokoMinutes || 30);
      setDailyReminderEnabled(settings.dailyReminderEnabled || false);
      setDailyReminderTime(settings.dailyReminderTime || '19:00');
      setDeliveryPlatforms(settings.deliveryPlatforms?.length > 0 ? settings.deliveryPlatforms : DELIVERY_PLATFORMS_AUSTRALIA);
      setDefaultDeliveryPlatform(settings.defaultDeliveryPlatform || null);
      // Firebase wins over localStorage so that theme syncs across devices.
      // localStorage is kept as fallback for users whose themeMode was not yet persisted.
      const cachedTheme = getCachedValue('orary_themeMode', null);
      setThemeMode(settings.themeMode ?? cachedTheme ?? 'light');
      if (settings.shiftRanges) setShiftRanges(settings.shiftRanges);
      setHolidayCountry(settings.holidayCountry || null);
      setHolidayRegion(settings.holidayRegion || null);
      setUseAutoHolidays(settings.useAutoHolidays || false);
      setAustralia88VisaYear(settings.australia88VisaYear ?? 1);
      setAustralia88ManualDays(settings.australia88ManualDays ?? 0);
      setAustralia88Year2StartDate(settings.australia88Year2StartDate ?? null);
      setAustralia88SecondVisaRule(settings.australia88SecondVisaRule ?? 'new');
      setEmailAnnouncements(settings.emailAnnouncements !== false);
      setNoticesRead(settings.noticesRead || []);
      setNoticesDismissed(settings.noticesDismissed || []);
      setDeadlineReminders(settings.deadlineReminders === true);
      setAustralia88Subclass(settings.australia88Subclass ?? null);
      setCurrencyCode(settings.currencyCode ?? null);
    };

    const loadConfig = async () => {
      const detected = toSupportedLanguage(i18n.language);
      setLoading(true);
      const cached = await firebaseService.getCachedUserSettings(currentUser.uid, detected);
      if (cached && !cancelled) {
        applySettings(cached);
        setLoading(false);
      }
      try {
        applySettings(await firebaseService.ensureUserDocument(currentUser, detected));
      } catch (err) {
        logger.error("Error loading user configuration:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadConfig();
    return () => { cancelled = true; };
  }, [currentUser]);

  // Cache primaryColor, themeMode, and language in localStorage to prevent flash on reload
  useEffect(() => {
    try { localStorage.setItem('orary_primaryColor', JSON.stringify(primaryColor)); } catch {}
  }, [primaryColor]);

  useEffect(() => {
    try { localStorage.setItem('orary_themeMode', JSON.stringify(themeMode)); } catch {}
  }, [themeMode]);

  useEffect(() => {
    try { localStorage.setItem('orary_language', JSON.stringify(language)); } catch {}
  }, [language]);

  // Apply theme mode to document body.
  // Dark mode is a premium feature — only add the class when user is verified premium.
  // Cleanup removes the dark class when ConfigProvider unmounts (user logs out).
  useEffect(() => {
    if (isPremium && themeMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    return () => {
      document.documentElement.classList.remove('dark');
    };
  }, [themeMode, isPremium]);

  // When premium is confirmed lost (subscription expired/cancelled), reset dark mode.
  // Clears state, localStorage, and Firestore so it doesn't persist.
  useEffect(() => {
    if (premiumLoading) return;
    if (!isPremium && themeMode === 'dark') {
      setThemeMode('light');
      try { localStorage.setItem('orary_themeMode', JSON.stringify('light')); } catch {}
      if (currentUser) {
        firebaseService.savePreferences(currentUser.uid, { themeMode: 'light' }).catch(() => {});
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPremium, premiumLoading]);

  // Generates color variations based on the primary color
  const thematicColors = useMemo(() => {
    return generateColorVariations(primaryColor);
  }, [primaryColor]);

  // Accent text colours for index.css: the darker one in light mode, the
  // accent itself in dark mode (see ACCENT_TEXT in utils/colorUtils)
  useEffect(() => {
    if (!thematicColors) return;
    const root = document.documentElement.style;
    root.setProperty('--orary-accent', thematicColors.base);
    root.setProperty('--orary-accent-text-light', thematicColors.text);
  }, [thematicColors]);

  // Save user preferences
  const savePreferences = useCallback(async (preferences) => {
    if (!currentUser) throw new Error("Unauthenticated user");

    // Setter per preference key. The optimistic update snapshots the previous
    // value through a functional update so it can be rolled back on failure.
    const setters = {
      primaryColor: setPrimaryColor,
      language: setLanguage,
      defaultDiscount: setDefaultDiscount,
      taxesPerWork: setTaxesPerWork,
      shiftRanges: setShiftRanges,
      deliveryEnabled: setDeliveryEnabled,
      weeklyHoursGoal: setWeeklyHoursGoal,
      smokoEnabled: setSmokoEnabled,
      smokoMinutes: setSmokoMinutes,
      dailyReminderEnabled: setDailyReminderEnabled,
      dailyReminderTime: setDailyReminderTime,
      themeMode: setThemeMode,
      deliveryPlatforms: setDeliveryPlatforms,
      defaultDeliveryPlatform: setDefaultDeliveryPlatform,
      holidayCountry: setHolidayCountry,
      holidayRegion: setHolidayRegion,
      useAutoHolidays: setUseAutoHolidays,
      australia88VisaYear: setAustralia88VisaYear,
      australia88ManualDays: setAustralia88ManualDays,
      australia88Year2StartDate: setAustralia88Year2StartDate,
      australia88SecondVisaRule: setAustralia88SecondVisaRule,
      emailAnnouncements: setEmailAnnouncements,
      noticesRead: setNoticesRead,
      noticesDismissed: setNoticesDismissed,
      deadlineReminders: setDeadlineReminders,
      australia88Subclass: setAustralia88Subclass,
      currencyCode: setCurrencyCode,
    };

    const applied = new Map(); // key -> previous value, for rollback
    const applyOptimistic = (key, value) => {
      setters[key]((prev) => {
        if (!applied.has(key)) applied.set(key, prev);
        return value;
      });
    };

    try {
      for (const [key, value] of Object.entries(preferences)) {
        if (value === undefined || !setters[key]) continue;
        if (key === 'themeMode' && value === 'dark' && !isPremium) continue;
        applyOptimistic(key, value);
        if (key === 'language') i18n.changeLanguage(value);
      }

      const safePreferences = { ...preferences };
      if (safePreferences.themeMode === 'dark' && !isPremium) {
        delete safePreferences.themeMode;
      }
      await firebaseService.savePreferences(currentUser.uid, safePreferences);
    } catch (err) {
      // Roll back the optimistic update so the UI matches the persisted state
      for (const [key, prevValue] of applied) {
        setters[key](prevValue);
        if (key === 'language') i18n.changeLanguage(prevValue);
      }
      logger.error("Error saving preferences:", err);
      throw err;
    }
  }, [currentUser, isPremium]);

  // Bundled view of the persisted user preferences. Mirrors the `settings.*`
  // shape stored in Firestore (see firebaseService prefMap), so consumers like
  // the export system can read a single `settings` object instead of pulling
  // each field individually.
  const settings = useMemo(() => ({
    primaryColor,
    language,
    defaultDiscount,
    taxesPerWork,
    weeklyHoursGoal,
    deliveryEnabled,
    smokoEnabled,
    smokoMinutes,
    dailyReminderEnabled,
    dailyReminderTime,
    themeMode,
    deliveryPlatforms,
    defaultDeliveryPlatform,
    shiftRanges,
    holidayCountry,
    holidayRegion,
    useAutoHolidays,
    australia88VisaYear,
    australia88ManualDays,
    australia88Year2StartDate,
    australia88SecondVisaRule,
    emailAnnouncements,
    noticesRead,
    noticesDismissed,
    deadlineReminders,
    australia88Subclass,
    currencyCode,
  }), [
    primaryColor, language, defaultDiscount, taxesPerWork, weeklyHoursGoal,
    deliveryEnabled, smokoEnabled, smokoMinutes, dailyReminderEnabled, dailyReminderTime,
    themeMode, deliveryPlatforms,
    defaultDeliveryPlatform, shiftRanges, holidayCountry, holidayRegion,
    useAutoHolidays, australia88VisaYear, australia88ManualDays, australia88Year2StartDate,
    australia88SecondVisaRule,
    emailAnnouncements,
    noticesRead,
    noticesDismissed,
    deadlineReminders,
    australia88Subclass,
    currencyCode,
  ]);

  // Currency used by every formatter (utils/currency). Set during render, not
  // in an effect, so the children rendered with this value already use it.
  const activeCurrency = resolveCurrency(currencyCode, holidayCountry);
  setCurrencyFormat({ code: activeCurrency, locale: getLocaleFromI18n(language) });

  const value = {
    loading,
    settings,
    primaryColor,
    language,
    defaultDiscount,
    taxesPerWork,
    weeklyHoursGoal,
    deliveryEnabled,
    smokoEnabled,
    smokoMinutes,
    dailyReminderEnabled,
    dailyReminderTime,
    themeMode,
    deliveryPlatforms,
    defaultDeliveryPlatform,
    shiftRanges,
    holidayCountry,
    holidayRegion,
    useAutoHolidays,
    australia88VisaYear,
    australia88ManualDays,
    australia88Year2StartDate,
    australia88SecondVisaRule,
    emailAnnouncements,
    noticesRead,
    noticesDismissed,
    deadlineReminders,
    australia88Subclass,
    currencyCode,
    activeCurrency,
    thematicColors,
    savePreferences,
    // Note: updateWeeklyHoursGoal can be merged into savePreferences
    updateWeeklyHoursGoal: (goal) => savePreferences({ weeklyHoursGoal: goal }),
  };

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
};
