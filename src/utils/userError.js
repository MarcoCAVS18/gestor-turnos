// src/utils/userError.js
// One way to turn any error into text for the user, in their language.
//
// Raw `err.message` is never shown: it is English (our own throws, Firebase,
// fetch) and often technical. Code that has something specific to tell the
// user throws an AppError with an i18n key; everything else falls back to a
// key chosen by the screen, or to a generic message.

export class AppError extends Error {
  constructor(i18nKey, { params, code, cause } = {}) {
    super(i18nKey);
    this.name = 'AppError';
    this.i18nKey = i18nKey;
    this.params = params;
    this.code = code || i18nKey;
    if (cause) this.cause = cause;
  }
}

// Firebase / network codes worth their own message. Both Firestore
// ('unavailable') and Functions ('functions/unavailable') spellings.
const CODE_KEYS = {
  unavailable: 'errors.offline',
  'deadline-exceeded': 'errors.offline',
  'permission-denied': 'errors.permission',
  unauthenticated: 'errors.sessionExpired',
  'resource-exhausted': 'errors.tooManyRequests',
};

const isOfflineError = (err) =>
  err instanceof TypeError && /fetch|network/i.test(err.message || '');

export const userErrorMessage = (err, t, fallbackKey = 'errors.somethingWentWrong') => {
  if (err?.i18nKey) return t(err.i18nKey, err.params);
  if (err?.localizedMessage) return err.localizedMessage;
  const code = typeof err?.code === 'string' ? err.code.replace(/^(functions|firestore|storage)\//, '') : '';
  if (CODE_KEYS[code]) return t(CODE_KEYS[code]);
  if (isOfflineError(err) || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return t('errors.offline');
  }
  return t(fallbackKey);
};
