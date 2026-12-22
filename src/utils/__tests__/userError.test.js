import { AppError, userErrorMessage } from '../userError';

const t = (key, params) => (params ? `${key}:${JSON.stringify(params)}` : key);

describe('userErrorMessage', () => {
  it('uses the key of an AppError, with its params', () => {
    expect(userErrorMessage(new AppError('auth.forgotPassword.cooldown', { params: { seconds: 30 } }), t))
      .toBe('auth.forgotPassword.cooldown:{"seconds":30}');
  });

  it('shows Stripe.js text as is (already in the user language)', () => {
    const err = Object.assign(new Error('Tu tarjeta fue rechazada.'), { localizedMessage: 'Tu tarjeta fue rechazada.' });
    expect(userErrorMessage(err, t)).toBe('Tu tarjeta fue rechazada.');
  });

  it('maps Firebase codes in both spellings', () => {
    expect(userErrorMessage({ code: 'permission-denied', message: 'Missing or insufficient permissions.' }, t)).toBe('errors.permission');
    expect(userErrorMessage({ code: 'functions/unavailable' }, t)).toBe('errors.offline');
  });

  it('treats a failed fetch as offline', () => {
    expect(userErrorMessage(new TypeError('Failed to fetch'), t)).toBe('errors.offline');
  });

  it('never shows a raw English message', () => {
    expect(userErrorMessage(new Error('Work ID is required'), t, 'settings.saveError')).toBe('settings.saveError');
    expect(userErrorMessage(new Error('boom'), t)).toBe('errors.somethingWentWrong');
    expect(userErrorMessage(undefined, t)).toBe('errors.somethingWentWrong');
  });
});
