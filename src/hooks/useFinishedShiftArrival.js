// src/hooks/useFinishedShiftArrival.js
// Notices when the Live session that was running here ends as a saved shift:
// `arriving` is its notice while it flies to the bell, `landings` how many
// have reached it.

import { useCallback, useEffect, useRef, useState } from 'react';
import { LIVE_FINISHED_PREFIX } from '../data/notices/live';

export const useFinishedShiftArrival = (notices, sessionId) => {
  const lastSession = useRef(null);
  const [arriving, setArriving] = useState(null);
  const [landings, setLandings] = useState(0);

  useEffect(() => {
    if (sessionId) {
      lastSession.current = sessionId;
      return;
    }
    if (!lastSession.current) return;
    // The shift can take a moment to reach the list
    const notice = notices.find((n) => n.id === `${LIVE_FINISHED_PREFIX}${lastSession.current}`);
    if (!notice) return;
    lastSession.current = null;
    setArriving(notice);
  }, [notices, sessionId]);

  const land = useCallback(() => {
    setArriving(null);
    setLandings((n) => n + 1);
  }, []);

  return { arriving, landings, land };
};
