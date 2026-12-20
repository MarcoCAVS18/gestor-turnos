// src/hooks/useFaqDoc.js
// The FAQ page text, from src/locales/<lang>/faq.json ("faq" namespace).
// Registered here so it loads with the FAQ page, not in the main bundle.

import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import faqEn from '../locales/en/faq.json';
import faqEs from '../locales/es/faq.json';
import faqFr from '../locales/fr/faq.json';

const BUNDLES = { en: faqEn, es: faqEs, fr: faqFr };
Object.entries(BUNDLES).forEach(([lng, doc]) => {
  if (!i18n.hasResourceBundle(lng, 'faq')) i18n.addResourceBundle(lng, 'faq', doc, true, true);
});

/** { t, groups: [{ id, title, items: [[q, a]] }] } in the current language. */
export const useFaqDoc = () => {
  const { t } = useTranslation('faq');
  const groups = t('groups', { returnObjects: true });
  return { t, groups: Array.isArray(groups) ? groups : [] };
};
