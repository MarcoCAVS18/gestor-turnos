// src/hooks/useDateLocale.js
// The BCP-47 locale to format dates and numbers with: the app language, with
// the browser's region when they match (en-AU, es-AR). Never a fixed 'en-US'.

import { useTranslation } from 'react-i18next';
import { getLocaleFromI18n } from '../utils/locale';

export const useDateLocale = () => {
  const { i18n } = useTranslation();
  return getLocaleFromI18n((i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2));
};

export default useDateLocale;
