// src/components/settings/NotificationsSection/index.jsx
//
// Opt-in daily "log your shift" reminder, the opt-in for deadline reminders
// (NoticesContext schedules them), and the opt-out for product news
// emails (settings.emailAnnouncements, also set by the email's unsubscribe
// link). The schedule is native-only (iOS/Android via Capacitor); on web the
// preference is saved but no notification fires (the web has no persistent
// scheduling API).

import { useState, useEffect } from 'react';
import { Bell, CalendarClock, Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../../contexts/AppContext';
import SettingsRow, { SettingsSwitchLine } from '../SettingsRow';
import Switch from '../../ui/Switch';
import {
  requestNotificationPermission,
  scheduleDailyReminder,
  cancelDailyReminder,
} from '../../../services/native/nativeNotifications';
import logger from '../../../utils/logger';

const NotificationsSection = () => {
  const { t } = useTranslation();
  const {
    dailyReminderEnabled = false,
    dailyReminderTime = '19:00',
    emailAnnouncements = true,
    deadlineReminders = false,
    savePreferences,
  } = useApp();

  const [enabled, setEnabled] = useState(dailyReminderEnabled);
  const [time, setTime] = useState(dailyReminderTime);

  useEffect(() => {
    setEnabled(dailyReminderEnabled);
    setTime(dailyReminderTime);
  }, [dailyReminderEnabled, dailyReminderTime]);

  const save = (updates) => savePreferences(updates)
    .catch((error) => logger.error('Error saving notification settings:', error));

  const handleToggle = async (next) => {
    setEnabled(next);
    if (next) {
      await requestNotificationPermission();
      await scheduleDailyReminder(time);
    } else {
      await cancelDailyReminder();
    }
    save({ dailyReminderEnabled: next, dailyReminderTime: time });
  };

  const handleDeadlines = async (next) => {
    if (next) await requestNotificationPermission();
    save({ deadlineReminders: next });
  };

  const handleTimeChange = async (next) => {
    setTime(next);
    if (enabled) await scheduleDailyReminder(next);
    save({ dailyReminderEnabled: enabled, dailyReminderTime: next });
  };

  return (
    <>
      <SettingsRow
        anchor="notifications-section"
        icon={Bell}
        title={t('settings.notifications.dailyReminder')}
        description={t('settings.notifications.dailyReminderDesc')}
        value={enabled ? time : t('settings.rows.off')}
        detail={(
          <div className="space-y-4">
            <p className="text-xs text-gray-500 dark:text-gray-400">{t('settings.notifications.dailyReminderDesc')}</p>
            <SettingsSwitchLine label={t('settings.notifications.dailyReminder')} checked={enabled} onChange={handleToggle} />
            {enabled && (
              <label className="flex items-center justify-between gap-4 whitespace-nowrap p-3 rounded-xl bg-gray-50 dark:bg-slate-700/50 text-sm font-medium text-gray-900 dark:text-gray-100">
                {t('settings.notifications.time')}
                <input
                  type="time"
                  value={time}
                  onChange={(e) => handleTimeChange(e.target.value)}
                  className="w-32 flex-none min-h-[36px] px-2 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2"
                />
              </label>
            )}
          </div>
        )}
      />
      <SettingsRow
        icon={CalendarClock}
        title={t('settings.notifications.deadlines')}
        description={t('settings.notifications.deadlinesDesc')}
        control={<Switch checked={deadlineReminders} onChange={handleDeadlines} label={t('settings.notifications.deadlines')} />}
      />
      <SettingsRow
        icon={Mail}
        title={t('settings.notifications.emailNews')}
        description={t('settings.notifications.emailNewsDesc')}
        control={<Switch checked={emailAnnouncements} onChange={(next) => save({ emailAnnouncements: next })} label={t('settings.notifications.emailNews')} />}
      />
    </>
  );
};

export default NotificationsSection;
