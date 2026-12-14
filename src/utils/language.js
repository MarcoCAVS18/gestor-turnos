// src/utils/language.js
// App languages and normalisation of detected codes ('es-AR' → 'es').

export const SUPPORTED_LANGUAGES = ['en', 'es', 'fr'];

export const toSupportedLanguage = (lng) => {
  const code = String(lng || '').slice(0, 2).toLowerCase();
  return SUPPORTED_LANGUAGES.includes(code) ? code : 'en';
};
