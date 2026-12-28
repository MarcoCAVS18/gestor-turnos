// src/utils/blog.js
// Blog helpers that the app itself needs. Kept out of src/data/blogPosts.js so
// linking to an article doesn't pull the whole blog content into the app bundle.

export const BLOG_LANGS = ['en', 'es', 'fr'];

/** "/blog", "/es/blog/<slug>"… English has no prefix. */
export const blogPath = (lang, slug = '') =>
  `${lang === 'en' ? '' : `/${lang}`}/blog${slug ? `/${slug}` : ''}`;

/** The app language ("es-AR", "fr"…) reduced to a blog language. */
export const toBlogLang = (language) => {
  const short = String(language || 'en').slice(0, 2);
  return BLOG_LANGS.includes(short) ? short : 'en';
};

// The guide to the 2027 Working Holiday Maker changes (120 days, registration
// and invitation). Linked from the app, the visa settings and announcement emails.
export const WHM_RULES_POST_SLUG = 'working-holiday-visa-ballot-second-third-year';
// How to claim super back when leaving (linked from the visa page)
export const DASP_POST_SLUG = 'claim-super-dasp-working-holiday';
export const SUPER_POST_SLUG = 'superannuation-working-holiday-makers';

// The one accent the blog uses (Orary pink). Articles no longer carry their own colour.
// pink-600, like the landing: 4.6:1 on white, so it works as text and under
// white text (pink-500 only reached 3.5:1).
export const BLOG_ACCENT = '#DB2777';

// Article topics, in the order the filters show them.
export const BLOG_TOPICS = {
  visa: { en: 'Working Holiday Visa', es: 'Working Holiday Visa', fr: 'Working Holiday Visa' },
  earnings: { en: 'Earnings', es: 'Sueldo y ganancias', fr: 'Revenus' },
  tax: { en: 'Tax & refunds', es: 'Impuestos y devoluciones', fr: 'Impôts et remboursements' },
  delivery: { en: 'Delivery & gig', es: 'Delivery y apps', fr: 'Livraison' },
  shifts: { en: 'Shift work', es: 'Trabajo por turnos', fr: 'Travail en horaires variables' },
};

export const blogTopicLabel = (topic, lang = 'en') =>
  BLOG_TOPICS[topic]?.[lang] || BLOG_TOPICS[topic]?.en || topic;

/** "AU" → "Australia" / "Australie", in the blog language. */
export const blogCountryLabel = (code, lang = 'en') => {
  try {
    return new Intl.DisplayNames([lang], { type: 'region' }).of(code) || code;
  } catch {
    return code;
  }
};

/** Anchor id for an article heading ("Qué cambia" → "que-cambia"). */
export const blogHeadingId = (text) =>
  String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
