// src/services/broadcastService.js
// Notices the admin sends to every user: one document that all apps read and
// only the adminSendBroadcast function writes.

import { doc, onSnapshot } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from './firebase';
import logger from '../utils/logger';

/** Calls onChange with [{ id, title, text, to, sentAt }], newest first. Returns the unsubscribe. */
export const subscribeToBroadcasts = (onChange) => onSnapshot(
  doc(db, 'app_notices', 'current'),
  (snap) => onChange(snap.data()?.items || []),
  (err) => logger.warn('Could not load the notices from Orary:', err)
);

export const sendBroadcast = async (content, to) => {
  const result = await httpsCallable(functions, 'adminSendBroadcast')({ mode: 'send', content, to });
  return result.data;
};

export const withdrawBroadcast = (id) => httpsCallable(functions, 'adminSendBroadcast')({ mode: 'withdraw', id });
