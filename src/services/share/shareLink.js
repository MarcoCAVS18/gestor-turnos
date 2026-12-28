// src/services/share/shareLink.js
// Shares a link the best way the platform allows:
//   native app → system share sheet (navigator.share doesn't exist in the WebView)
//   mobile web → navigator.share
//   otherwise  → copies it to the clipboard

import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';

/** @returns {Promise<boolean>} true if the text was copied */
export const copyToClipboard = async (text) => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();
    const copied = document.execCommand('copy');
    textArea.remove();
    return copied;
  } catch {
    return false;
  }
};

const isCancel = (error) =>
  error?.name === 'AbortError' || /cancel|dismiss/i.test(error?.message || '');

/**
 * @param {{ title: string, text?: string, url: string, dialogTitle?: string, copyText?: string }} options
 *   copyText: what goes to the clipboard when there is no share sheet (the url by default)
 * @returns {Promise<'shared' | 'copied' | 'cancelled' | 'failed'>}
 */
export const shareLink = async ({ title, text, url, dialogTitle, copyText = url }) => {
  try {
    if (Capacitor.isNativePlatform()) {
      await Share.share({ title, text, url, dialogTitle });
      return 'shared';
    }
    if (navigator.share) {
      await navigator.share({ title, text, url });
      return 'shared';
    }
  } catch (error) {
    if (isCancel(error)) return 'cancelled';
  }
  return (await copyToClipboard(copyText)) ? 'copied' : 'failed';
};
