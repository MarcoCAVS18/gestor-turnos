// src/i18n.js
// i18next configuration. Each language is its own chunk (~140 KB apiece), so a
// visitor downloads only the one they use instead of all three in the main
// bundle. Chunks ship inside the native app too, so it still works offline.
// index.js waits for `i18nReady` before the first render.

import { useEffect, useState } from 'react';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

export const SUPPORTED_LANGUAGES = ['en', 'es', 'fr'];

const loadTranslation = (lng) => import(`./locales/${lng}/translation.json`).then((m) => m.default || m);

// Backend: the "translation" namespace comes from the chunk above. Other
// namespaces (faq, legal) are added by their pages with addResourceBundle.
const lazyBackend = {
  type: 'backend',
  init() {},
  read(lng, ns, callback) {
    if (ns !== 'translation' || !SUPPORTED_LANGUAGES.includes(lng)) {
      callback(null, i18n.getResourceBundle(lng, ns) || {});
      return;
    }
    loadTranslation(lng).then((data) => callback(null, data), (err) => callback(err, null));
  },
};

// i18next v23+ prints a promotional Locize message via console.log with no opt-out config.
// This targeted filter removes it without touching any other logs.
const _origLog = console.log.bind(console);
console.log = (...args) => {
  if (args.some(a => typeof a === 'string' && a.includes('locize.com'))) return;
  _origLog(...args);
};

// /es and /fr (landing, blog) are in their URL's language: load it before the
// first render, so the pre-rendered page doesn't switch language on load.
const pathLanguage = typeof window !== 'undefined'
  ? (window.location.pathname.match(/^\/(es|fr)(?:\/|$)/) || [])[1]
  : undefined;
const isLandingPath = typeof window !== 'undefined' && /^\/(es|fr)\/?$/.test(window.location.pathname);

i18n.use(initReactI18next).use(LanguageDetector);
if (process.env.NODE_ENV !== 'test') i18n.use(lazyBackend);

export const i18nReady = i18n.init({
  // Tests read every language synchronously; the app loads them on demand.
  // The condition must be written out (not a variable) so webpack drops the
  // require()s from the production bundle.
  ...(process.env.NODE_ENV === 'test' ? {
    resources: {
      en: { translation: require('./locales/en/translation.json') },
      es: { translation: require('./locales/es/translation.json') },
      fr: { translation: require('./locales/fr/translation.json') },
    },
  } : {}),
  ...(isLandingPath ? { lng: pathLanguage } : {}),
  preload: pathLanguage ? [pathLanguage] : [],
  supportedLngs: SUPPORTED_LANGUAGES,
  load: 'languageOnly',
  // Every language has every key (same structure in en/es/fr), so a Spanish
  // visitor doesn't need English as a fallback; other languages get English.
  fallbackLng: (code) => (SUPPORTED_LANGUAGES.includes(String(code || '').slice(0, 2)) ? [] : ['en']),
  partialBundledLanguages: true,
  interpolation: {
    escapeValue: false, // React already escapes values
  },
  react: {
    useSuspense: false,
  },
  detection: {
    order: ['localStorage', 'navigator'],
    cacheUserLanguage: true,
  },
});

/**
 * Makes sure `lng` is loaded (pages in a fixed language that isn't the app's,
 * like /fr/blog for a Spanish user) and re-renders once it is.
 */
export const useLanguageLoaded = (lng) => {
  const [, setLoaded] = useState(0);
  useEffect(() => {
    if (!lng || i18n.hasResourceBundle(lng, 'translation')) return undefined;
    // Re-render when the bundle is really in. Not only on loadLanguages'
    // promise: a second call while the first is loading (StrictMode, a
    // remount) resolves at once, before the data arrives.
    const done = () => { if (i18n.hasResourceBundle(lng, 'translation')) setLoaded((n) => n + 1); };
    i18n.on('loaded', done);
    i18n.loadLanguages(lng).then(done);
    return () => i18n.off('loaded', done);
  }, [lng]);
};

export default i18n;
