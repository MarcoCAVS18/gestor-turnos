// src/hooks/useImageDataUri.js
// Loads an image and returns it as a data: URI (null while loading or if it
// can't be read). Needed to put a remote image, like the profile photo, inside
// an SVG that is later drawn to a canvas: such SVGs can't load external URLs.

import { useEffect, useState } from 'react';
import logger from '../utils/logger';

const toDataUri = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(blob);
});

export const useImageDataUri = (url) => {
  const [dataUri, setDataUri] = useState(null);

  useEffect(() => {
    setDataUri(null);
    if (!url) return undefined;
    if (url.startsWith('data:')) { setDataUri(url); return undefined; }
    let cancelled = false;
    fetch(url, { mode: 'cors' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        if (!blob.type.startsWith('image/')) throw new Error(`not an image: ${blob.type}`);
        return toDataUri(blob);
      })
      .then((uri) => { if (!cancelled) setDataUri(uri); })
      .catch((err) => logger.warn('useImageDataUri: could not load image', err));
    return () => { cancelled = true; };
  }, [url]);

  return dataUri;
};

export default useImageDataUri;
