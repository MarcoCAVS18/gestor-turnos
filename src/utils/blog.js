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
