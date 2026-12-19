// scripts/sitemap-lastmod.js
// Fills in real <lastmod> dates in build/sitemap.xml after `react-scripts build`
// (public/sitemap.xml stays the hand-written template: URLs, hreflang, images).
//   - Blog articles: their own `updated` (or `date`) in src/data/blogPosts.js,
//     per language when the translation has its own.
//   - Blog indexes: the newest article in that language.
//   - Other pages: last git commit of the files that make the page.
// A URL with no rule keeps the template's date and is reported, so a new page
// doesn't silently go stale. Runs in `npm run build:prod`.

const fs = require('fs');
const path = require('path');
const { lastCommitDate } = require('./git-dates');

const ROOT = path.join(__dirname, '..');
const SITEMAP = path.join(ROOT, 'build', 'sitemap.xml');
const ORIGIN = 'https://orary.app';

const LANDING = ['src/pages/Landing.jsx', 'src/components/landing'];
const PAGE_FILES = {
  '/': LANDING,
  '/es': LANDING,
  '/fr': LANDING,
  '/australia-88': ['src/pages/Australia88.jsx'],
  '/faq': ['src/pages/FAQ.jsx'],
  '/privacy': ['src/pages/legal/PrivacyPolicy.jsx', 'src/pages/legal/LegalPageShell.jsx', 'src/locales/*/legal/privacy.json'],
  '/terms': ['src/pages/legal/TermsOfService.jsx', 'src/pages/legal/LegalPageShell.jsx', 'src/locales/*/legal/terms.json'],
};

// blogPosts.js is an ES module with no imports: evaluate it as a function body.
function loadBlogPosts() {
  const src = fs.readFileSync(path.join(ROOT, 'src', 'data', 'blogPosts.js'), 'utf8')
    .replace(/^export const /gm, 'const ');
  // eslint-disable-next-line no-new-func
  return new Function(`${src}\nreturn BLOG_POSTS;`)();
}

function blogDates(posts) {
  const byPath = {};
  const newest = { en: '', es: '', fr: '' };
  for (const post of posts) {
    const base = post.updated || post.date;
    const entries = [['en', base], ...Object.entries(post.translations || {}).map(([lang, tr]) => [lang, tr.updated || tr.date || base])];
    for (const [lang, date] of entries) {
      if (!date || !(lang in newest)) continue;
      byPath[`${lang === 'en' ? '' : `/${lang}`}/blog/${post.slug}`] = date;
      if (date > newest[lang]) newest[lang] = date;
    }
  }
  const blogPage = lastCommitDate(['src/pages/Blog.jsx']);
  for (const lang of Object.keys(newest)) {
    const latest = [newest[lang], blogPage].sort().pop();
    byPath[`${lang === 'en' ? '' : `/${lang}`}/blog`] = latest;
  }
  return byPath;
}

function main() {
  if (!fs.existsSync(SITEMAP)) {
    console.error('[sitemap-lastmod] build/sitemap.xml not found: run the build first');
    process.exit(1);
  }
  const dates = blogDates(loadBlogPosts());
  for (const [route, files] of Object.entries(PAGE_FILES)) dates[route] = lastCommitDate(files);

  const missing = [];
  let changed = 0;
  const xml = fs.readFileSync(SITEMAP, 'utf8').replace(
    /<loc>([^<]+)<\/loc>(\s*)<lastmod>[^<]*<\/lastmod>/g,
    (match, loc, space) => {
      const route = loc.replace(ORIGIN, '') || '/';
      const date = dates[route];
      if (!date) { missing.push(route); return match; }
      changed += 1;
      return `<loc>${loc}</loc>${space}<lastmod>${date}</lastmod>`;
    }
  );
  fs.writeFileSync(SITEMAP, xml);
  console.log(`[sitemap-lastmod] ${changed} dates set`);
  if (missing.length) console.warn(`[sitemap-lastmod] no rule, kept template date: ${missing.join(', ')}`);
}

main();
