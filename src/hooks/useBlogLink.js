// src/hooks/useBlogLink.js
// Links into the blog in the app's language: /es/blog/… for Spanish, /blog/…
// for English. Posts without a translation fall back to English by themselves.

import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { blogPath, toBlogLang } from '../utils/blog';

export const useBlogLink = () => {
  const { i18n } = useTranslation();
  const lang = toBlogLang(i18n.resolvedLanguage || i18n.language);
  return useCallback((slug = '') => blogPath(lang, slug), [lang]);
};
