// src/constants/validation.js
// Messages follow the app language (they were English only).

import i18n from '../i18n';

const msg = (key, opts) => i18n.t(`forms.validation.${key}`, opts);

export const VALIDATION_RULES = {
  required: (value) => !value || !value.toString().trim() ? msg('required') : '',

  email: (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return value && !emailRegex.test(value) ? msg('invalidEmail') : '';
  },

  minLength: (min) => (value) =>
    value && value.length < min ? msg('minLength', { count: min }) : '',

  maxLength: (max) => (value) =>
    value && value.length > max ? msg('maxLength', { count: max }) : '',

  positiveNumber: (value) => {
    // Normalize: accept both ',' and '.' as decimal separator
    const normalized = value?.toString().replace(',', '.');
    const num = parseFloat(normalized);
    return value && (isNaN(num) || num <= 0) ? msg('positiveNumber') : '';
  },

  timeFormat: (value) => {
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    return value && !timeRegex.test(value) ? msg('invalidTime') : '';
  },

  dateFormat: (value) => {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    return value && !dateRegex.test(value) ? msg('invalidDate') : '';
  },

  password: (value) => {
    if (!value) return msg('passwordRequired');
    if (value.length < 6) return msg('minLength', { count: 6 });

    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumber = /[0-9]/.test(value);

    if (!hasUpperCase && !hasLowerCase) return msg('passwordLetter');
    if (!hasNumber && !hasUpperCase && !hasLowerCase) return msg('passwordWeak');

    return '';
  }
};
