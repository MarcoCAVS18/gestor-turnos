// scripts/prerender.js
// Pre-renders public routes to static HTML after `npm run build`.
// Usage:  npm run prerender   (or as part of npm run build:prod)
//
// How it works:
//  1. Starts a minimal static HTTP server serving the build/ directory
//  2. For each public route, loads the page in headless Chrome (puppeteer)
//  3. Blocks all Firebase/Google API requests so auth never hangs
//  4. Waits for React to fully render (#root > *)
//  5. Saves the resulting HTML to build/<route>/index.html
//     and notes the page's title for its preview image (scripts/og-images.js)
//  6. Firebase Hosting serves static files before applying rewrites,
//     so these pre-rendered files are served to Google on the first crawl.

const puppeteer = require('puppeteer');
const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const { renderOgImages, readOgImage } = require('./og-images');

// ─── Configuration ─────────────────────────────────────────────────────────
const BUILD_DIR = path.join(__dirname, '..', 'build');
const PORT = 3737;

// Custom user agent that AuthContext detects to skip Firebase loading
const PRERENDER_USER_AGENT = 'OraryPrerender';

// Public routes to pre-render (never include protected/auth-required routes)
const ROUTES = ['/', '/es', '/fr', '/login', '/register', '/forgot-password', '/terms', '/privacy', '/australia-88', '/faq', '/blog', '/blog/superannuation-working-holiday-makers', '/blog/claim-super-dasp-working-holiday', '/blog/working-holiday-visa-ballot-second-third-year', '/blog/second-third-working-holiday-visa-application-guide', '/blog/track-88-days-working-holiday-visa', '/blog/working-holiday-visa-days-calculator', '/blog/best-apps-casual-workers-2026', '/blog/working-holiday-maker-tax-refund-australia', '/blog/is-delivery-driving-worth-it', '/blog/specified-work-eligible-postcodes-australia', '/blog/subclass-417-vs-462-working-holiday', '/blog/working-holiday-visa-evidence-payslips', '/blog/working-holiday-visa-mistakes', '/blog/how-to-calculate-your-pay', '/blog/understand-australian-payslip', '/blog/tax-delivery-gig-workers-australia', '/blog/mileage-deduction-delivery-riders', '/blog/track-delivery-earnings-multiple-apps', '/blog/how-to-track-work-shifts', '/blog/working-holiday-visa-new-zealand-guide', '/blog/canada-iec-working-holiday-guide', '/blog/uk-ireland-tax-working-holiday', '/blog/new-zealand-ird-tax-backpackers', '/blog/penalty-rates-australia-explained', '/blog/casual-vs-part-time-pay-australia', '/blog/am-i-being-underpaid-australia', '/blog/best-vehicle-for-delivery', '/blog/delivery-rider-tax-deductions', '/blog/budgeting-irregular-income', '/blog/how-orary-calculates-earnings', '/blog/orary-vs-spreadsheet-shift-tracking', '/blog/orary-vs-generic-time-tracking-apps', '/blog/export-shift-data-tax-time',
  // Localized blog (add a post's /es|/fr route here when you add its translation)
  '/es/blog', '/fr/blog',
  '/es/blog/superannuation-working-holiday-makers', '/fr/blog/superannuation-working-holiday-makers',
  '/es/blog/claim-super-dasp-working-holiday', '/fr/blog/claim-super-dasp-working-holiday',
  '/es/blog/working-holiday-visa-ballot-second-third-year', '/fr/blog/working-holiday-visa-ballot-second-third-year',
  '/es/blog/second-third-working-holiday-visa-application-guide', '/fr/blog/second-third-working-holiday-visa-application-guide',
  '/es/blog/specified-work-eligible-postcodes-australia', '/fr/blog/specified-work-eligible-postcodes-australia',
  '/es/blog/subclass-417-vs-462-working-holiday', '/fr/blog/subclass-417-vs-462-working-holiday',
  '/es/blog/track-88-days-working-holiday-visa', '/fr/blog/track-88-days-working-holiday-visa',
  '/es/blog/working-holiday-visa-days-calculator', '/fr/blog/working-holiday-visa-days-calculator',
  '/es/blog/working-holiday-maker-tax-refund-australia', '/fr/blog/working-holiday-maker-tax-refund-australia',
  '/es/blog/working-holiday-visa-evidence-payslips', '/fr/blog/working-holiday-visa-evidence-payslips',
  '/es/blog/how-to-calculate-your-pay', '/fr/blog/how-to-calculate-your-pay',
  '/es/blog/orary-vs-spreadsheet-shift-tracking', '/fr/blog/orary-vs-spreadsheet-shift-tracking',
  '/es/blog/orary-vs-generic-time-tracking-apps', '/fr/blog/orary-vs-generic-time-tracking-apps',
  '/es/blog/mileage-deduction-delivery-riders', '/fr/blog/mileage-deduction-delivery-riders',
  '/es/blog/track-delivery-earnings-multiple-apps', '/fr/blog/track-delivery-earnings-multiple-apps',
  '/es/blog/how-to-track-work-shifts', '/fr/blog/how-to-track-work-shifts',
  '/es/blog/working-holiday-visa-new-zealand-guide', '/fr/blog/working-holiday-visa-new-zealand-guide'];

// Third-party domains to block (Firebase, Google APIs, analytics, payment)
const BLOCKED_DOMAINS = [
  'firebaseio.com',
  'firestore.googleapis.com',
  'cloudfunctions.net',
  'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com',
  'googleapis.com',
  'gstatic.com',
  'google-analytics.com',
  'googletagmanager.com',
  'stripe.com',
  'bigdatacloud.net',
  'frankfurter.app',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
];

// ─── Minimal static file server ────────────────────────────────────────────
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const parsedUrl = url.parse(req.url);
      let pathname = parsedUrl.pathname;

      // Normalize double slashes
      pathname = pathname.replace(/\/+/g, '/');

      let filePath = path.join(BUILD_DIR, pathname);

      // If no extension → SPA route → always serve main index.html so React
      // renders a fresh page (pre-rendered .html files are output, not input)
      if (!path.extname(pathname)) {
        filePath = path.join(BUILD_DIR, 'index.html');
      }

      // Security: prevent directory traversal
      if (!filePath.startsWith(BUILD_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }

      if (!fs.existsSync(filePath)) {
        // Fallback to main index.html (SPA catch-all)
        filePath = path.join(BUILD_DIR, 'index.html');
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(500);
          res.end('Server error');
        } else {
          res.writeHead(200, { 'Content-Type': contentType });
          res.end(data);
        }
      });
    });

    server.listen(PORT, '127.0.0.1', () => {
      resolve(server);
    });
  });
}

// ─── Head deduplication ────────────────────────────────────────────────────
// react-helmet-async sometimes leaves stale tags in the snapshot when the auth
// state resolves mid-render (base app Helmet fires first, then the page Helmet
// fires but the old tags aren't removed from the DOM before Puppeteer captures).
// We keep the LAST occurrence of each unique head tag so the page-specific
// canonical/title/description always wins over any base/fallback values.

function deduplicateHead(html) {
  // robots (the shell says "index", /login says "noindex"), og:image and the
  // other share tags — keep last (a second prerender over the
  // same build starts from a landing that is already rendered)
  const seen = [...html.matchAll(/<meta (?:property|name)="((?:og:image|og:site_name|twitter:|article:section|robots(?="))[^"]*)"[^>]*>/g)];
  seen.forEach((m, i) => {
    if (seen.slice(i + 1).some((later) => later[1] === m[1])) html = html.replace(m[0], '');
  });

  // <title> — keep last (handles both plain <title> and <title data-rh="true">)
  const titles = [...html.matchAll(/<title[^>]*>[^<]*<\/title>/g)];
  for (let i = 0; i < titles.length - 1; i++) {
    html = html.replace(titles[i][0], '');
  }

  // <link rel="canonical"> — keep last
  const canonicals = [...html.matchAll(/<link rel="canonical"[^>]*>/g)];
  for (let i = 0; i < canonicals.length - 1; i++) {
    html = html.replace(canonicals[i][0], '');
  }

  // <meta name="description"> — keep last
  const descriptions = [...html.matchAll(/<meta name="description"[^>]*>/g)];
  for (let i = 0; i < descriptions.length - 1; i++) {
    html = html.replace(descriptions[i][0], '');
  }

  // <meta property="og:title"> — keep last
  const ogTitles = [...html.matchAll(/<meta property="og:title"[^>]*>/g)];
  for (let i = 0; i < ogTitles.length - 1; i++) {
    html = html.replace(ogTitles[i][0], '');
  }

  // <meta property="og:description"> — keep last
  const ogDescs = [...html.matchAll(/<meta property="og:description"[^>]*>/g)];
  for (let i = 0; i < ogDescs.length - 1; i++) {
    html = html.replace(ogDescs[i][0], '');
  }

  // <meta property="og:url"> — keep last
  const ogUrls = [...html.matchAll(/<meta property="og:url"[^>]*>/g)];
  for (let i = 0; i < ogUrls.length - 1; i++) {
    html = html.replace(ogUrls[i][0], '');
  }

  // Sync <title> to the surviving og:title — fixes the race condition where
  // react-helmet-async emits an early English title before i18next finishes
  // switching language, causing the stale title to win the dedup above.
  const ogTitleFinal = html.match(/<meta property="og:title" content="([^"]+)"/);
  if (ogTitleFinal) {
    html = html.replace(/<title[^>]*>[^<]*<\/title>/g, '');
    html = html.replace('<head>', `<head><title>${ogTitleFinal[1]}</title>`);
  }

  return html;
}

// ─── Main pre-render function ───────────────────────────────────────────────
async function prerender() {
  if (!fs.existsSync(BUILD_DIR)) {
    console.error('❌  build/ directory not found. Run `npm run build` first.');
    process.exit(1);
  }

  console.log('\n🔧  Starting pre-render server...');
  const server = await startServer();
  console.log(`✅  Static server on http://localhost:${PORT}`);

  // Use system Chrome if available (faster than downloading Chromium)
  const systemChrome =
    process.env.PUPPETEER_EXECUTABLE_PATH ||
    (() => {
      const candidates = [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/usr/bin/google-chrome-stable',
        '/usr/bin/chromium-browser',
        '/usr/bin/chromium',
      ];
      return candidates.find((p) => fs.existsSync(p));
    })();

  const launchOptions = {
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--disable-extensions',
    ],
  };

  if (systemChrome) {
    launchOptions.executablePath = systemChrome;
    console.log(`🌐  Using Chrome: ${systemChrome}`);
  }

  const browser = await puppeteer.launch(launchOptions);
  console.log('\n🚀  Pre-rendering routes...\n');

  let successCount = 0;
  let failCount = 0;
  const ogImages = [];

  // '/' goes last: its output overwrites build/index.html, the shell every other
  // route loads. Rendered first, all pages inherited the landing's head tags
  // (its og:image came first, so every shared link showed the landing's card).
  for (const route of [...ROUTES.filter((r) => r !== '/'), '/']) {
    let page;
    try {
      page = await browser.newPage();

      // Set the custom user agent — detected by AuthContext to skip Firebase
      await page.setUserAgent(PRERENDER_USER_AGENT);

      // Set the locale matching the route so i18next loads the right language
      // before React renders — /es → es, /fr → fr, everything else → en.
      const routeLang = route === '/es' ? 'es' : route === '/fr' ? 'fr' : 'en';
      const acceptLang = routeLang === 'es' ? 'es-ES,es;q=0.9' : routeLang === 'fr' ? 'fr-FR,fr;q=0.9' : 'en-US,en;q=0.9';
      await page.setExtraHTTPHeaders({ 'Accept-Language': acceptLang });
      await page.evaluateOnNewDocument((lang) => {
        localStorage.setItem('i18nextLng', lang);
      }, routeLang);

      // Block third-party requests (Firebase, Analytics, Fonts, etc.)
      await page.setRequestInterception(true);
      page.on('request', (request) => {
        const reqUrl = request.url();
        const isLocal = reqUrl.startsWith(`http://localhost:${PORT}`);
        const isBlocked = !isLocal && BLOCKED_DOMAINS.some((d) => reqUrl.includes(d));
        if (isBlocked) {
          request.abort();
        } else {
          request.continue();
        }
      });

      // Suppress console noise from the page
      page.on('console', () => {});
      page.on('pageerror', () => {});

      const pageUrl = `http://localhost:${PORT}${route}`;
      process.stdout.write(`  📄  ${route.padEnd(25)}`);

      // Navigate with retries. 'load' is more reliable than 'networkidle0',
      // which can flap forever under request interception / slow machines and
      // caused intermittent "Navigation timeout" failures on heavier posts.
      let navErr = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          await page.goto(pageUrl, { waitUntil: 'load', timeout: 45000 });
          navErr = null;
          break;
        } catch (e) {
          navErr = e;
          await new Promise((r) => setTimeout(r, 500));
        }
      }
      if (navErr) throw navErr;

      // Wait for React to render something inside #root
      await page.waitForSelector('#root > *', { timeout: 15000 }).catch(() => {
        // #root might still be empty if auth/loading blocks render
      });

      // Small stabilization delay for animations to settle
      await new Promise((r) => setTimeout(r, 300));

      const ogImage = await readOgImage(page);
      if (ogImage) ogImages.push(ogImage);

      const rawHtml = await page.content();
      const html = deduplicateHead(rawHtml);

      // Determine output path.
      // Root → build/index.html
      // Other routes → build/<route>.html (flat file, not a directory).
      // Firebase cleanUrls:true serves build/terms.html at /terms with 200 directly,
      // avoiding the 301 trailing-slash redirect that a build/terms/ directory would cause.
      let outputPath;
      if (route === '/') {
        outputPath = path.join(BUILD_DIR, 'index.html');
      } else {
        outputPath = path.join(BUILD_DIR, route.replace(/^\//, '') + '.html');
      }

      // Ensure nested directories exist (e.g. build/blog/ for /blog/<slug>).
      fs.mkdirSync(path.dirname(outputPath), { recursive: true });
      fs.writeFileSync(outputPath, html, 'utf8');
      const sizeKb = Math.round(Buffer.byteLength(html, 'utf8') / 1024);
      console.log(`✅  saved (${sizeKb} KB)`);
      successCount++;
    } catch (err) {
      console.log(`❌  failed: ${err.message}`);
      failCount++;
    } finally {
      if (page) await page.close().catch(() => {});
    }
  }

  console.log('\n🖼   Drawing preview images...');
  console.log(`✅  ${await renderOgImages(browser, ogImages, BUILD_DIR)} images in build/og/`);

  await browser.close();
  server.close();

  console.log(`\n────────────────────────────────────────`);
  console.log(`Pre-render complete: ${successCount} ✅  ${failCount} ❌`);
  console.log(`────────────────────────────────────────\n`);

  if (failCount > 0) process.exit(1);
}

prerender().catch((err) => {
  console.error('\n❌  Pre-render fatal error:', err.message);
  process.exit(1);
});
