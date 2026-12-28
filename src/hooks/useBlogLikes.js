// src/hooks/useBlogLikes.js
// Like count of a blog article and this visitor's own like.

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchLikes, hasLiked, sendLike } from '../services/blogLikesService';
import logger from '../utils/logger';

/** @returns {{ count: number|null, liked: boolean, toggle: () => void }} count is null until known */
export const useBlogLikes = (slug) => {
  const [count, setCount] = useState(null);
  const [liked, setLiked] = useState(false);
  const sending = useRef(false);

  useEffect(() => {
    // The prerendered HTML must not freeze a count
    if (!slug || navigator.userAgent === 'OraryPrerender') return undefined;
    let current = true;
    setCount(null);
    setLiked(hasLiked(slug));
    fetchLikes(slug)
      .then((n) => { if (current && !sending.current) setCount(n); })
      .catch((err) => logger.warn('Could not load the likes', err));
    return () => { current = false; };
  }, [slug]);

  // Shows the change at once and takes it back if the server refuses it
  const toggle = useCallback(async () => {
    if (sending.current) return;
    sending.current = true;
    const next = !liked;
    const before = count;
    setLiked(next);
    setCount(Math.max(0, (before || 0) + (next ? 1 : -1)));
    try {
      setCount(await sendLike(slug, next));
    } catch (err) {
      logger.warn('Could not save the like', err);
      setLiked(!next);
      setCount(before);
    } finally {
      sending.current = false;
    }
  }, [slug, liked, count]);

  return { count, liked, toggle };
};
