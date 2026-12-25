// src/services/firebase.js

import { initializeApp } from 'firebase/app';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  connectFirestoreEmulator,
} from 'firebase/firestore';
import { getAuth, initializeAuth, indexedDBLocalPersistence, connectAuthEmulator } from 'firebase/auth';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { Capacitor } from '@capacitor/core';

// Firebase configuration from environment variables only
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID
};

// Initialize Firebase, Firestore, Auth and Storage
const app = initializeApp(firebaseConfig);
// Persistent cache (IndexedDB): the app opens with the last data it saw and
// shifts logged without signal (farms, remote areas) are kept on the device
// and synced when the connection is back. Falls back to memory if IndexedDB
// is unavailable (some private browsing modes).
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

// On native (iOS/Android), use initializeAuth with indexedDBLocalPersistence to prevent
// Firebase from loading the browser popup/redirect resolver (gapi.js), which is
// incompatible with WKWebView and causes blank screen + CORS errors.
// On web, getAuth() is used as-is — no change to web behavior.
const auth = Capacitor.isNativePlatform()
  ? initializeAuth(app, { persistence: indexedDBLocalPersistence })
  : getAuth(app);

const storage = getStorage(app);
const functions = getFunctions(app, 'us-central1');

// Local development: route everything to the Firebase Emulator Suite so the app
// never touches production data. Enabled by REACT_APP_USE_EMULATOR=true (set by
// the `dev` npm script). Web only — native devices can't reach the host's
// localhost. See firebase.json "emulators" and `npm run dev` / `npm run seed`.
// Ports default to firebase.json; overridable to run a second, isolated
// emulator set (the e2e tester) without touching the usual one.
const port = (name, fallback) => Number(process.env[`REACT_APP_EMULATOR_${name}_PORT`]) || fallback;

// Base URL of the HTTP (non-callable) Cloud Functions: Stripe, parsePDF, calendar token.
export const FUNCTIONS_URL = process.env.REACT_APP_USE_EMULATOR === 'true'
  ? `http://localhost:${port('FUNCTIONS', 5001)}/${firebaseConfig.projectId || 'gestionturnos-7ec99'}/us-central1`
  : `https://us-central1-${firebaseConfig.projectId || 'gestionturnos-7ec99'}.cloudfunctions.net`;

if (process.env.REACT_APP_USE_EMULATOR === 'true' && !Capacitor.isNativePlatform()) {
  connectFirestoreEmulator(db, '127.0.0.1', port('FIRESTORE', 8080));
  connectAuthEmulator(auth, `http://127.0.0.1:${port('AUTH', 9099)}`, { disableWarnings: true });
  connectStorageEmulator(storage, '127.0.0.1', port('STORAGE', 9199));
  connectFunctionsEmulator(functions, '127.0.0.1', port('FUNCTIONS', 5001));
  // eslint-disable-next-line no-console
  console.info('%c[firebase] Using local emulators (Auth · Firestore · Storage · Functions)', 'color:#6366F1;font-weight:bold');
}

// App Check (web): every Firestore/Functions/Storage request carries a token
// proving it comes from orary.app and not from a script. Off until the site key
// is set (REACT_APP_RECAPTCHA_ENTERPRISE_SITE_KEY, Firebase console → App Check).
// Not on native (needs Play Integrity / App Attest through a Capacitor plugin),
// not with the emulators, not while prerendering. Enforcement is switched on in
// the console only once the metrics show legitimate traffic carries tokens.
//
// It loads reCAPTCHA (~360 KB), so the content pages (landing, blog, FAQ,
// /australia-88, legal), which never call Firebase, don't start it: it starts
// at boot on any other page, or on the way from a content page to the app
// (AppCheckOnRoute in App.js calls ensureAppCheck before that page's effects).
const APP_CHECK_SITE_KEY = process.env.REACT_APP_RECAPTCHA_ENTERPRISE_SITE_KEY;
const appCheckEnabled = Boolean(
  APP_CHECK_SITE_KEY
  && !Capacitor.isNativePlatform()
  && process.env.REACT_APP_USE_EMULATOR !== 'true'
  && typeof navigator !== 'undefined'
  && navigator.userAgent !== 'OraryPrerender'
);
let appCheckStarted = false;

/** Pages that show content only and make no Firebase calls. */
export const isContentPage = (pathname) =>
  /^\/(?:(?:es|fr)\/?)?$|^\/(?:(?:es|fr)\/)?blog(?:\/|$)|^\/(?:faq|australia-88|privacy|terms)\/?$/.test(pathname);

/** Starts App Check once (no-op where it doesn't apply). */
export const ensureAppCheck = () => {
  if (appCheckStarted || !appCheckEnabled) return;
  appCheckStarted = true;
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(APP_CHECK_SITE_KEY),
    isTokenAutoRefreshEnabled: true,
  });
};

if (typeof window !== 'undefined' && !isContentPage(window.location.pathname)) ensureAppCheck();

export { db, auth, storage, functions };
export default app;