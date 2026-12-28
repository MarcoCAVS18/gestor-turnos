// src/data/notices/live.js
// Live Mode notices, for every country: a session left running for many hours,
// and the shifts Live Mode saved in the last days.

const RECENT_DAYS = 7;
const MAX_FINISHED = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

export const LIVE_FINISHED_PREFIX = 'live-finished-';

const liveNotices = ({ works, shifts = [], longSession, describeShift, todayKey }) => {
  const isRecent = (shift) => {
    const days = (Date.parse(todayKey) - Date.parse(shift.endDate || shift.startDate)) / DAY_MS;
    return days >= 0 && days <= RECENT_DAYS;
  };
  const finished = shifts
    .filter((s) => s.isLive && s.liveSessionId && isRecent(s))
    .sort((a, b) => `${b.startDate} ${b.startTime}`.localeCompare(`${a.startDate} ${a.startTime}`))
    .slice(0, MAX_FINISHED);

  return [
    longSession && {
      id: `live-forgotten-${longSession.id}`,
      key: 'liveForgotten',
      params: { job: longSession.job },
      urgent: true,
      action: { type: 'live' },
    },
    ...finished.map((shift) => ({
      id: `${LIVE_FINISHED_PREFIX}${shift.liveSessionId}`,
      key: 'liveFinished',
      params: { job: works.find((w) => w.id === shift.workId)?.name || '', ...describeShift?.(shift) },
      dismissible: true,
      action: { type: 'shift', shiftId: shift.id },
    })),
  ].filter(Boolean);
};

export default liveNotices;
