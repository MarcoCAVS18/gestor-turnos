// src/data/notices/app.js
// News about Orary, for every country: what changed lately (data/updates.js)
// and what the admin sent to everyone (/admin). Only inside the app: neither
// ever becomes a phone notification.

import { RECENT_UPDATES } from '../updates';

const RECENT_DAYS = 30;
const MAX_UPDATES = 2;
const DAY_MS = 24 * 60 * 60 * 1000;

export const BROADCAST_PREFIX = 'broadcast-';

const appNotices = ({ broadcasts, country, todayKey }) => {
  const isRecent = (ms) => Date.parse(todayKey) - ms <= RECENT_DAYS * DAY_MS;

  return [
    ...(broadcasts || []).filter((b) => isRecent(b.sentAt)).map((b) => ({
      id: `${BROADCAST_PREFIX}${b.id}`,
      title: b.title,
      text: b.text,
      dismissible: true,
      action: b.to ? { type: 'route', to: b.to } : { type: 'none' },
    })),
    ...RECENT_UPDATES
      .filter((u) => (!u.country || u.country === country) && isRecent(Date.parse(u.date)))
      .slice(0, MAX_UPDATES)
      .map((u) => ({
        id: `update-${u.id}`,
        title: u.title,
        text: u.text,
        dismissible: true,
        action: { type: 'route', to: u.to },
      })),
  ];
};

export default appNotices;
