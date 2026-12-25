// src/hooks/useRotatingIndex.js
// An index that moves to the next of `count` items every `interval` ms, for
// cards that show one thing at a time. It stays put while `paused` (hover or
// focus inside the card) and when the OS asks for reduced motion; any manual
// change restarts the wait, so a tap is never followed by an instant jump.

import { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export const useRotatingIndex = (count, { interval = 6000, paused = false } = {}) => {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  // Bumped on every manual change, so the timer below starts over
  const [touch, setTouch] = useState(0);

  // A slide can disappear (data changed): never point past the end
  const current = count > 0 ? index % count : 0;

  useEffect(() => {
    if (count < 2 || paused || reduceMotion) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearInterval(id);
  }, [count, interval, paused, reduceMotion, touch]);

  const goTo = useCallback((i) => {
    setIndex(i);
    setTouch((n) => n + 1);
  }, []);

  const next = useCallback(() => {
    if (count < 2) return;
    setIndex((i) => (i + 1) % count);
    setTouch((n) => n + 1);
  }, [count]);

  return { index: current, goTo, next };
};
