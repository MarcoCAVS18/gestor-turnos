// src/services/notices.js
// The notices behind the bell. They are worked out from the user's own data
// (jobs, shifts, Live Mode session) and country, plus news about Orary. Only
// which ones were read or dismissed is stored
// (settings.noticesRead, settings.noticesDismissed: lists of ids).
//
// A notice (see src/data/notices/):
//   id          stable: reading or dismissing is remembered by it
//   key         texts: notices.items.<key>.title and .text
//   title, text instead of a key, for news: { en, es, fr }
//   params      values for those texts
//   urgent      listed first, title in amber: visa days or a date at risk
//   dismissible news and dates can be removed; things to fix can't, they go
//               away by themselves once fixed
//   deadline    { date, showDaysBefore, remindDaysBefore }: listed only in the
//               last days, and reminded on the phone (native apps) only if
//               the user turned that on in Settings
//   action      { type: 'work', workId } | { type: 'shift', shiftId } | { type: 'live' }
//               | { type: 'route', to } | { type: 'post', slug } | { type: 'none' }

import { NOTICES_BY_COUNTRY, GENERAL_NOTICES } from '../data/notices';

const DAY_MS = 24 * 60 * 60 * 1000;
const REMINDER_HOUR = 10;

const daysBetween = (fromKey, toKey) => Math.round((Date.parse(toKey) - Date.parse(fromKey)) / DAY_MS);

/** Everything that applies to the user, dates far away included. */
const applicableNotices = ({ country, dismissed = [], ...context }) => {
  const builders = [...GENERAL_NOTICES, NOTICES_BY_COUNTRY[country]].filter(Boolean);
  return builders.flatMap((build) => build({ ...context, country }))
    .filter((n) => !(n.dismissible && dismissed.includes(n.id)))
    .map((n) => (n.deadline ? { ...n, daysLeft: daysBetween(context.todayKey, n.deadline.date) } : n))
    .filter((n) => !n.deadline || n.daysLeft >= 0);
};

/** The list the bell shows: urgent ones first. */
export const getNotices = ({ read = [], ...context }) => {
  const list = applicableNotices(context)
    .filter((n) => !n.deadline || n.daysLeft <= n.deadline.showDaysBefore)
    .map((n) => ({
      ...n,
      unread: !read.includes(n.id),
      params: n.deadline ? { ...n.params, count: n.daysLeft } : n.params,
    }));
  return [...list.filter((n) => n.urgent), ...list.filter((n) => !n.urgent)];
};

/** Phone reminders still to come for the user's deadlines, soonest first. */
export const getDeadlineReminders = (context, now = new Date()) =>
  applicableNotices(context)
    .filter((n) => n.deadline)
    .flatMap((n) => n.deadline.remindDaysBefore.map((days) => {
      const [y, m, d] = n.deadline.date.split('-').map(Number);
      return { key: n.key, params: { ...n.params, count: days }, at: new Date(y, m - 1, d - days, REMINDER_HOUR) };
    }))
    .filter((r) => r.at > now)
    .sort((a, b) => a.at - b.at);
