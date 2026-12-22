// src/utils/sessionHint.js
// A flag in localStorage that says "someone was signed in on this device".
// Firebase restores the session asynchronously (IndexedDB), so on startup the
// app can't know yet; public/boot.js reads this flag before React loads to go
// straight to the app with a splash instead of flashing the landing page.
// Keep SESSION_HINT_KEY in sync with public/boot.js.

export const SESSION_HINT_KEY = 'orary_has_session';

export const hasSessionHint = () => {
  try {
    return localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch {
    return false;
  }
};

export const setSessionHint = (signedIn) => {
  try {
    if (signedIn) localStorage.setItem(SESSION_HINT_KEY, '1');
    else localStorage.removeItem(SESSION_HINT_KEY);
  } catch {
    // Storage blocked: the app just starts the slow way.
  }
};

// Signed-in user whose last theme was dark (ConfigContext caches it): the
// splash starts dark too, instead of flashing light before the dark app.
// Same check as public/boot.js.
export const startsDark = () => {
  try {
    return hasSessionHint() && localStorage.getItem('orary_themeMode') === '"dark"';
  } catch {
    return false;
  }
};

// Remove the boot splash set by public/boot.js once React has something to show
export const endBootSplash = () => {
  document.documentElement.classList.remove('orary-booting', 'orary-booting-native', 'orary-booting-dark');
};
