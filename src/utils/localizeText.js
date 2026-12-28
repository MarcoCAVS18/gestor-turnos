// src/utils/localizeText.js
/** Picks the app language from an inline text { en, es, fr }; English when missing. */
export const localizeText = (field, language) =>
  field?.[String(language || 'en').slice(0, 2)] || field?.en || '';
