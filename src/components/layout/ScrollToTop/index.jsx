// src/components/layout/ScrollToTop/index.jsx
// Every page opens at the top (window on phones, the main scroll container on
// desktop), unless the URL points at an anchor.

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '../../../utils/analytics';
import { scrollAppToTop } from '../../../utils/scroll';

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Skip scroll-to-top when navigating with a hash anchor (e.g. /about#feedback)
    if (hash) return;
    scrollAppToTop();
    trackPageView(pathname, document.title);
  }, [pathname, hash]);

  return null;
};

export default ScrollToTop;
