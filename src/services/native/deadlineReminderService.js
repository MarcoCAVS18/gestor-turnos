// src/services/native/deadlineReminderService.js
// Phone reminders for the notices that have a date (services/notices.js).
// Scheduled on the device, no server. Native only: no-op on the web.

import { Capacitor } from '@capacitor/core';
import i18n from '../../i18n';
import logger from '../../utils/logger';

// Reserved notification ID range for deadline reminders: 4000–4019
const ID_BASE = 4000;
const MAX = 20;
const IDS = Array.from({ length: MAX }, (_, i) => ({ id: ID_BASE + i }));

/** Replaces every scheduled deadline reminder with these ([] cancels them). */
export const syncDeadlineReminders = async (reminders) => {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.cancel({ notifications: IDS });
    if (!reminders.length) return;
    const { display } = await LocalNotifications.checkPermissions();
    if (display !== 'granted') return;
    await LocalNotifications.schedule({
      notifications: reminders.slice(0, MAX).map(({ key, params, at }, i) => ({
        id: ID_BASE + i,
        title: i18n.t(`notices.items.${key}.title`, params),
        body: i18n.t(`notices.items.${key}.text`, params),
        schedule: { at },
        iconColor: '#EC4899',
      })),
    });
  } catch (err) {
    logger.warn('[deadlineReminderService] syncDeadlineReminders error:', err);
  }
};
