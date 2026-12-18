// functions/adminGuard.js
// Who may call an admin function. Pure, so it can be tested without Firebase.
//
// Three conditions, all server-side (none can be forged by the client):
//   1. the `admin` custom claim,
//   2. a Google sign-in, so the account is protected by Google's 2-step
//      verification and a leaked Orary password never gives admin
//      (the local emulator is exempt: its seeded admin uses a password),
//   3. a sign-in from the last 30 minutes (auth_time).

const RECENT_LOGIN_WINDOW_SECONDS = 30 * 60;
const ADMIN_SIGN_IN_PROVIDER = 'google.com';

/** @returns {null | { code: string, message: string }} why the call is refused. */
function adminDenial(token, { nowSeconds = Date.now() / 1000, emulator = false } = {}) {
  if (!token || token.admin !== true) return { code: 'permission-denied', message: 'Admin access required.' };
  if (!emulator && token.firebase?.sign_in_provider !== ADMIN_SIGN_IN_PROVIDER) {
    return { code: 'permission-denied', message: 'admin-google-required' };
  }
  if (!(nowSeconds - token.auth_time <= RECENT_LOGIN_WINDOW_SECONDS)) {
    return { code: 'failed-precondition', message: 'Recent authentication required. Please sign in again before performing this action.' };
  }
  return null;
}

module.exports = { adminDenial, RECENT_LOGIN_WINDOW_SECONDS, ADMIN_SIGN_IN_PROVIDER };
