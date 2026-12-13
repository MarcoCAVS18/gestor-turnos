// src/hooks/useScrollToAnchor.js
// Scrolls to the section named in the URL hash (/settings#goals) once the page
// has rendered. Matches [data-anchor="goals"] or #goals and picks the visible
// one, since some pages render a section twice (desktop and mobile layouts).

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const useScrollToAnchor = (delay = 300) => {
  const { hash } = useLocation();

  useEffect(() => {
    const name = hash.replace('#', '');
    if (!name) return undefined;
    const timer = setTimeout(() => {
      const candidates = [
        ...document.querySelectorAll(`[data-anchor="${CSS.escape(name)}"]`),
        document.getElementById(name),
      ].filter(Boolean);
      const visible = candidates.find((el) => el.getClientRects().length > 0);
      visible?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, delay);
    return () => clearTimeout(timer);
  }, [hash, delay]);
};
