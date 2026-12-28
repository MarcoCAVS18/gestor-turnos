// src/hooks/useTopEscape.js
// Escape closes a dialog, but only the one on top: when a dialog opens over
// another, both would hear the key and close together.

import { useEffect, useRef } from 'react';

// Open dialogs, the last one on top
const openDialogs = [];

/**
 * @param {() => void} onEscape
 * @param {boolean} [enabled=true] - false: Escape does nothing, and does not
 *   reach the dialog underneath either
 */
export const useTopEscape = (onEscape, enabled = true) => {
  // Kept in a ref: a new callback on every render must not move the dialog to
  // the top of the stack
  const latest = useRef({ onEscape, enabled });
  useEffect(() => { latest.current = { onEscape, enabled }; });

  useEffect(() => {
    const id = Symbol('dialog');
    openDialogs.push(id);
    const onKey = (e) => {
      if (e.key !== 'Escape' || openDialogs[openDialogs.length - 1] !== id) return;
      // The other dialogs' listeners run after this one, when it may have closed
      e.stopImmediatePropagation();
      if (latest.current.enabled) latest.current.onEscape();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      openDialogs.splice(openDialogs.indexOf(id), 1);
    };
  }, []);
};
