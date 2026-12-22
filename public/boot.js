/* public/boot.js — runs before React (blocking, in <head>).
 * Signed-in users opening the landing (/, /es, /fr) go straight to /dashboard
 * (not /login: "sign out" with biometrics only locks the app there), and any
 * app page shows a plain background instead of the pre-rendered landing HTML
 * until React is ready. Reads the flag set by src/utils/sessionHint.js.
 * External file because the CSP does not allow inline scripts. */
(function () {
  try {
    var signedIn = localStorage.getItem('orary_has_session') === '1';
    var path = location.pathname.replace(/\/+$/, '') || '/';

    if (signedIn && (path === '/' || path === '/es' || path === '/fr')) {
      history.replaceState(history.state, '', '/dashboard' + location.search + location.hash);
      path = '/dashboard';
    }

    // Pages that have their own content (pre-rendered or public): leave alone.
    var PUBLIC = /^\/(?:$|es$|fr$|login|register|forgot-password|reset-password|verify-email|privacy|terms|australia-88|faq|blog|es\/blog|fr\/blog|share\/|error)/;
    if (PUBLIC.test(path)) return;

    var native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
    document.documentElement.classList.add(native ? 'orary-booting-native' : 'orary-booting');
    // Last theme was dark (cached by ConfigContext): start dark, no light flash
    if (!native && signedIn && localStorage.getItem('orary_themeMode') === '"dark"') {
      document.documentElement.classList.add('orary-booting-dark');
    }
    // Safety net: never keep the page hidden if React fails to start.
    setTimeout(function () {
      document.documentElement.classList.remove('orary-booting', 'orary-booting-native', 'orary-booting-dark');
    }, 10000);
  } catch (e) {
    /* storage blocked or old browser: normal startup */
  }
})();
