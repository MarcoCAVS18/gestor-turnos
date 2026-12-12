// src/hooks/useLiveModeLauncher.js
// Opens Live Mode from any screen. Live Mode has no page of its own: it lives
// in modals (start / active session) and the floating card. The screen that
// uses this hook renders `liveModeModals` and calls `openLiveMode`.

import React, { useState, useCallback } from 'react';
import LiveModeStartModal from '../components/modals/liveMode/LiveModeStartModal';
import LiveModeActiveModal from '../components/modals/liveMode/LiveModeActiveModal';
import { useLiveMode } from './useLiveMode';

export const useLiveModeLauncher = () => {
  const { isActive } = useLiveMode();
  const [startOpen, setStartOpen] = useState(false);
  const [activeOpen, setActiveOpen] = useState(false);

  // Start a session, or show the one already running
  const openLiveMode = useCallback(() => {
    if (isActive) setActiveOpen(true);
    else setStartOpen(true);
  }, [isActive]);

  const showActiveLiveMode = useCallback(() => setActiveOpen(true), []);

  const liveModeModals = (
    <>
      <LiveModeStartModal isOpen={startOpen} onClose={() => setStartOpen(false)} />
      <LiveModeActiveModal isOpen={activeOpen} onClose={() => setActiveOpen(false)} />
    </>
  );

  return { openLiveMode, showActiveLiveMode, liveModeModals };
};
