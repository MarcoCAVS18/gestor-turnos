// scripts/og-images.js
// Draws the 1200×630 preview image of each public page (what WhatsApp & co.
// show with a shared link) into build/og/. Called by scripts/prerender.js with
// the title each page declares in its own og:title, so there is no second list
// of titles to keep in sync.

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const WIDTH = 1200;
const HEIGHT = 630;
const PREFIX = 'https://orary.app/og/';

// One flat ground per blog topic (keys of BLOG_TOPICS); the rest of the site
// uses the default. White text reads at 4.5:1 or more on all of them.
const GROUNDS = {
  visa: '#B4236A',
  tax: '#14532D',
  earnings: '#1D4ED8',
  delivery: '#B43C0B',
  shifts: '#5B2A86',
  default: '#111827',
};

const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const font = (file) => fs.readFileSync(path.join(ROOT, 'public/assets/fonts/poppins', file)).toString('base64');

let assets;
const loadAssets = () => {
  if (!assets) {
    assets = {
      logo: fs.readFileSync(path.join(ROOT, 'public/assets/SVG/logo.svg'), 'utf8').replace(/<\?xml[^>]*\?>/, ''),
      bold: font('Poppins-Bold.woff2'),
      medium: font('Poppins-Medium.woff2'),
    };
  }
  return assets;
};

const titleSize = (title) => {
  if (title.length <= 40) return 84;
  if (title.length <= 65) return 68;
  if (title.length <= 90) return 58;
  return 50;
};

const html = ({ title, topic, topicLabel }) => {
  const { logo, bold, medium } = loadAssets();
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:P;font-weight:700;src:url(data:font/woff2;base64,${bold})}
@font-face{font-family:P;font-weight:500;src:url(data:font/woff2;base64,${medium})}
*{box-sizing:border-box;margin:0}
body{width:${WIDTH}px;height:${HEIGHT}px;overflow:hidden;position:relative;padding:56px 64px;display:flex;flex-direction:column;
  justify-content:space-between;background:${GROUNDS[topic] || GROUNDS.default};color:#fff;font:500 28px/1.3 P}
svg{fill:#fff;display:block}
.mark{position:absolute;right:-150px;bottom:-250px;opacity:.13}
.mark svg{width:760px;height:760px}
header,footer{position:relative;display:flex;align-items:center;justify-content:space-between}
.brand{display:flex;align-items:center;gap:16px;font-weight:700;font-size:40px}
.brand svg{width:84px;height:84px;margin:-14px 0}
h1{position:relative;max-width:1010px;font-weight:700;font-size:${titleSize(title)}px;line-height:1.14;letter-spacing:-.02em;text-wrap:balance}
</style></head><body>
<div class="mark">${logo}</div>
<header><div class="brand">${logo}<span>Orary</span></div><span>${escapeHtml(topicLabel || '')}</span></header>
<h1>${escapeHtml(title)}</h1>
<footer><span>orary.app</span></footer>
</body></html>`;
};

/**
 * What a rendered page says about its preview image, or null if it has none.
 * @param {import('puppeteer').Page} page
 */
const readOgImage = async (page) => {
  const meta = await page.evaluate(() => {
    const last = (sel) => [...document.head.querySelectorAll(sel)].pop()?.content || '';
    return {
      url: last('meta[property="og:image"]'),
      title: last('meta[property="og:title"]'),
      topic: last('meta[name="orary:topic"]'),
      topicLabel: last('meta[property="article:section"]'),
    };
  });
  return meta.url.startsWith(PREFIX) && meta.title ? meta : null;
};

/** Site name at either end of a page title: the image already carries the logo. */
const cleanTitle = (title) => title.replace(/^Orary\s*[|—–:-]\s*/, '').replace(/\s*[|—–-]\s*Orary$/, '');

/** Draws the images; returns how many were written. */
async function renderOgImages(browser, items, buildDir) {
  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT });
  try {
    for (const item of items) {
      const file = path.join(buildDir, 'og', item.url.slice(PREFIX.length));
      if (!file.startsWith(path.join(buildDir, 'og') + path.sep)) throw new Error(`Bad og:image path: ${item.url}`);
      await page.setContent(html({ ...item, title: cleanTitle(item.title) }), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      // JPEG: WhatsApp skips previews over ~300 KB
      await page.screenshot({ path: file, type: 'jpeg', quality: 86 });
    }
  } finally {
    await page.close();
  }
  return items.length;
}

module.exports = { renderOgImages, readOgImage };
