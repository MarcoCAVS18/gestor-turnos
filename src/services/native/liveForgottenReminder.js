// src/services/native/liveForgottenReminder.js
// "Did you forget to end your shift?" on the phone. Scheduled when the session
// starts, so it arrives with the app closed (the app's own timer stops then).
// Native only: on the web the running app sends it (LiveModeContext).

import { Capacitor } from '@capacitor/core';
import i18n from '../../i18n';
import logger from '../../utils/logger';

const ID = 4100;

/** @param {Date|null} at - when to send it; null or past: nothing pending */
export const syncForgottenReminder = async (at, hours) => {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    // A time already past was sent by the phone: leave that one alone
    if (at && at <= new Date()) return;
    await LocalNotifications.cancel({ notifications: [{ id: ID }] });
    if (!at) return;
    const { display } = await LocalNotifications.checkPermissions();
    if (display !== 'granted') return;
    await LocalNotifications.schedule({
      notifications: [{
        id: ID,
        title: i18n.t('liveMode.notifications.forgotTitle'),
        body: i18n.t('liveMode.notifications.forgotBody', { hours }),
        schedule: { at, allowWhileIdle: true },
        iconColor: '#EC4899',
      }],
    });
  } catch (err) {
    logger.warn('[liveForgottenReminder] error:', err);
  }
};
