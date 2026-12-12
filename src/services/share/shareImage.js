// src/services/share/shareImage.js
// Shares an image the best way the platform allows:
//   native app → system share sheet (via nativeSave, same as exports)
//   mobile web → navigator.share with the file (Instagram, WhatsApp...)
//   otherwise  → download
// Reusable for any generated image, not only the visa stories.

import { isNativePlatform, nativeSave } from '../export/utils/nativeSave';
import logger from '../../utils/logger';

const download = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/**
 * @param {Blob} blob
 * @param {string} filename - e.g. "orary-88-days.png"
 * @param {{ title?: string, text?: string }} [meta]
 * @returns {Promise<'shared' | 'downloaded' | 'cancelled'>}
 */
export const shareImage = async (blob, filename, { title, text } = {}) => {
  if (isNativePlatform()) {
    await nativeSave(blob, filename);
    return 'shared';
  }

  const file = new File([blob], filename, { type: blob.type || 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title, text });
      return 'shared';
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
      logger.warn('navigator.share failed, downloading instead', err);
    }
  }

  download(blob, filename);
  return 'downloaded';
};

/** Saves the image without opening a share sheet (desktop "Download"). */
export const downloadImage = download;
