// src/utils/downloadFile.js
// Save a generated file: browser download on the web, the share sheet on
// iOS/Android (a WebView can't download through a link).

import { isNativePlatform, nativeSave } from '../services/export/utils/nativeSave';

export const downloadFile = async (blob, filename) => {
  if (isNativePlatform()) {
    await nativeSave(blob, filename);
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
