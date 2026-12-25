#!/usr/bin/env node
// scripts/security-audit.mjs — passive security check of the live site.
//   npm run audit:prod                 (https://orary.app)
//   SITE=http://127.0.0.1:5000 npm run audit:prod   (a local hosting emulator)
//
// Read-only: GET / OPTIONS / HEAD requests plus a few unauthenticated reads
// that must be refused. It never signs in, never writes, never sends email.
// Exit code 1 when something fails, so it can run before or after a deploy.

import { execSync } from 'node:child_process';

const SITE = (process.env.SITE || 'https://orary.app').replace(/\/$/, '');
const PROJECT = 'gestionturnos-7ec99';
const BUCKET = `${PROJECT}.firebasestorage.app`;
const FUNCTIONS = `https://us-central1-${PROJECT}.cloudfunctions.net`;
const UA = { 'User-Agent': 'orary-security-audit' };

const results = [];
const record = (level, area, message) => results.push({ level, area, message });
const pass = (area, m) => record('pass', area, m);
const fail = (area, m) => record('FAIL', area, m);
const warn = (area, m) => record('warn', area, m);

const get = (url, opts = {}) => fetch(url, { redirect: 'manual', ...opts, headers: { ...UA, ...(opts.headers || {}) } });

async function headers() {
  const r = await get(`${SITE}/`);
  const h = (k) => r.headers.get(k) || '';
  const csp = h('content-security-policy');
  const area = 'headers';
  if (!csp) return fail(area, 'no Content-Security-Policy');
  const directive = (name) => (csp.split(';').map((d) => d.trim()).find((d) => d.startsWith(`${name} `)) || '');
  const script = directive('script-src') || directive('default-src');
  if (/'unsafe-inline'|'unsafe-eval'(?!-)|\s\*(\s|$)|\bhttps?:(\s|$)|\bdata:/.test(script)) fail(area, `script-src allows inline/eval/any host: ${script}`);
  else pass(area, 'script-src: no unsafe-inline, unsafe-eval or wildcard');
  if (!/object-src 'none'/.test(csp) && !/default-src 'none'/.test(csp)) warn(area, "CSP has no object-src 'none'");
  if (!/frame-ancestors/.test(csp) && h('x-frame-options').toUpperCase() !== 'DENY') fail(area, 'page can be framed (clickjacking)');
  else pass(area, 'cannot be framed');
  if (!/base-uri/.test(csp)) warn(area, "CSP has no base-uri (a stray <base> tag could redirect relative URLs)");
  const hsts = h('strict-transport-security');
  if (SITE.startsWith('https:') && !/max-age=(\d{8,})/.test(hsts)) fail(area, `weak or missing HSTS: ${hsts}`);
  else if (SITE.startsWith('https:')) pass(area, 'HSTS ≥ 1 year');
  if (h('x-content-type-options') !== 'nosniff') fail(area, 'no X-Content-Type-Options: nosniff');
  if (!h('referrer-policy')) warn(area, 'no Referrer-Policy');
  if (h('x-powered-by') || /express|nginx\/\d/i.test(h('server'))) warn(area, `server banner: ${h('x-powered-by') || h('server')}`);
  if (SITE.startsWith('https:')) {
    const http = await get(SITE.replace('https:', 'http:') + '/').catch(() => null);
    if (http && ![301, 302, 307, 308].includes(http.status)) fail(area, `http:// does not redirect (${http.status})`);
    else pass(area, 'http:// redirects to https');
  }
}

// Files that must never be served. Hosting answers unknown paths with the
// 404 page, so a 200 with real content is what counts.
const SECRET_PATHS = [
  '/.env', '/.env.production', '/.env.local', '/functions/.env', '/.git/config', '/.git/HEAD', '/.firebaserc',
  '/firebase.json', '/package.json', '/service-account.json', '/firebase-debug.log', '/firestore.rules',
  '/storage.rules', '/docs/AUDITORIA_2026-11.md', '/android/keystore.jks', '/.DS_Store', '/backup.zip',
];

async function exposedFiles() {
  const area = 'exposed files';
  const notFound = await (await get(`${SITE}/this-page-does-not-exist-${Date.now()}`)).text();
  let leaks = 0;
  for (const p of SECRET_PATHS) {
    const r = await get(`${SITE}${p}`);
    const body = r.status === 200 ? await r.text() : '';
    if (r.status === 200 && body !== notFound && !/<div id="root"/.test(body)) {
      leaks += 1;
      fail(area, `${p} is served (${body.length} bytes)`);
    }
  }
  if (!leaks) pass(area, `${SECRET_PATHS.length} sensitive paths not served`);
}

async function bundles() {
  const area = 'javascript';
  const manifest = await get(`${SITE}/asset-manifest.json`);
  let files = [];
  if (manifest.status === 200) {
    const m = await manifest.json();
    files = Object.values(m.files || {}).filter((f) => /\.js$/.test(f));
  } else {
    const html = await (await get(`${SITE}/`)).text();
    files = [...html.matchAll(/src="([^"]+\.js)"/g)].map((x) => x[1]);
  }
  if (!files.length) return warn(area, 'no bundles found to scan');
  const PATTERNS = {
    'Stripe secret key': /\b(sk|rk)_(live|test)_[A-Za-z0-9]{10,}/,
    'Stripe webhook secret': /\bwhsec_[A-Za-z0-9]{10,}/,
    'Resend API key': /\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{8,}/,
    'private key': /-----BEGIN (RSA |EC )?PRIVATE KEY-----/,
    'service account': /"type"\s*:\s*"service_account"/,
    'Google OAuth client secret': /GOCSPX-[A-Za-z0-9_-]{10,}/,
    'unsubscribe/cron secret name with value': /(UNSUBSCRIBE_SECRET|CRON_SECRET)["']?\s*[:=]\s*["'][^"']{6,}/,
  };
  let found = 0;
  let maps = 0;
  let apiKey = null;
  for (const f of files) {
    const url = f.startsWith('http') ? f : `${SITE}${f.startsWith('/') ? '' : '/'}${f}`;
    const r = await get(url);
    if (r.status !== 200) continue;
    const js = await r.text();
    for (const [name, re] of Object.entries(PATTERNS)) {
      if (re.test(js)) { found += 1; fail(area, `${name} in ${f}`); }
    }
    apiKey = apiKey || (js.match(/AIza[0-9A-Za-z_-]{35}/) || [])[0];
    if (/sourceMappingURL=/.test(js)) {
      const map = await get(`${url}.map`, { method: 'HEAD' });
      if (map.status === 200) maps += 1;
    }
  }
  if (!found) pass(area, `${files.length} bundles: no secret keys`);
  if (maps) warn(area, `${maps} source maps are public (readable source code; not a secret leak, but helps an attacker)`);
  else pass(area, 'no public source maps');
  return apiKey;
}

// Unauthenticated reads that the rules must refuse.
async function backendClosed() {
  const area = 'backend (no session)';
  const fs = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
  const reads = {
    'list users': `${fs}/users?pageSize=1`,
    'list shifts': `${fs}/shifts?pageSize=1`,
    'list payslips': `${fs}/payslips?pageSize=1`,
    'list share tokens': `${fs}/shared_works?pageSize=1`,
    'list all reviews': `${fs}/feedback?pageSize=1`,
    'admin log': `${fs}/admin_audit?pageSize=1`,
    'config': `${fs}/config/automations`,
    'list payslip files': `https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o?prefix=payslip-files/`,
    'list profile photos': `https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o?prefix=profile-photos/`,
    'list bucket root': `https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o`,
  };
  let open = 0;
  for (const [name, url] of Object.entries(reads)) {
    const r = await get(url);
    const body = await r.text();
    const empty = r.status === 200 && /^\s*\{\s*\}\s*$|"items"\s*:\s*\[\s*\]|"prefixes"\s*:\s*\[\s*\]\s*,?\s*"items"\s*:\s*\[\s*\]/.test(body);
    if (r.status === 200 && !empty) { open += 1; fail(area, `${name}: readable without a session`); }
  }
  if (!open) pass(area, `${Object.keys(reads).length} reads refused`);

  for (const name of ['adminGetReport', 'adminSetPremiumStatus', 'sendSupportRequest']) {
    const r = await get(`${FUNCTIONS}/${name}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"data":{}}' });
    if (r.status === 200) fail(area, `${name} answers without a session`);
  }
  for (const name of ['createSubscription', 'getInvoices']) {
    const r = await get(`${FUNCTIONS}/${name}`, { method: 'OPTIONS', headers: { Origin: 'https://evil.example', 'Access-Control-Request-Method': 'POST' } });
    const allowed = r.headers.get('access-control-allow-origin');
    if (allowed === '*' || allowed === 'https://evil.example') fail(area, `${name} approves CORS for any site`);
  }
  pass(area, 'functions refuse calls without a session and from other sites');
}

async function authSettings(apiKey) {
  const area = 'sign-in';
  if (!apiKey) return warn(area, 'no Firebase web key found, skipped');
  // Email enumeration protection: with it on, createAuthUri never says
  // whether an address has an account.
  const r = await get(`https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=${apiKey}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Referer: `${SITE}/` },
    body: JSON.stringify({ identifier: `audit-${Date.now()}@example.com`, continueUri: `${SITE}/` }),
  });
  const b = await r.json().catch(() => ({}));
  if ('registered' in b) warn(area, 'email enumeration protection is off (anyone can check whether an address has an account): Firebase console → Authentication → Settings');
  else pass(area, 'email enumeration protection on');
}

// Build tooling: runs on our machine at build time, never ships to the
// browser or the server. Its findings are warnings, not failures.
const BUILD_ONLY = new Set(['react-scripts', 'postcss', 'tailwindcss', 'autoprefixer', '@svgr/webpack', 'workbox-webpack-plugin']);

function dependencies() {
  const area = 'dependencies';
  for (const [name, dir] of [['app', '.'], ['functions', 'functions']]) {
    let report;
    try {
      report = JSON.parse(execSync('npm audit --omit=dev --json', { cwd: dir, stdio: ['ignore', 'pipe', 'ignore'] }).toString());
    } catch (e) {
      try { report = JSON.parse(e.stdout.toString()); } catch { warn(area, `${name}: npm audit did not run`); continue; }
    }
    const vulns = Object.values(report.vulnerabilities || {});
    const serious = (v) => ['critical', 'high'].includes(v.severity);
    // A direct dependency we ship, flagged with its own advisory (not only through a sub-package)
    const shipped = vulns.filter((v) => v.isDirect && serious(v) && !BUILD_ONLY.has(v.name));
    const build = vulns.filter((v) => serious(v) && !shipped.includes(v));
    for (const v of shipped) {
      const fix = v.fixAvailable && typeof v.fixAvailable === 'object' ? ` (fix: ${v.fixAvailable.name}@${v.fixAvailable.version}${v.fixAvailable.isSemVerMajor ? ', major' : ''})` : '';
      fail(area, `${name}: ${v.name} ${v.severity}${fix}`);
    }
    if (build.length) warn(area, `${name}: ${build.length} critical/high in sub-packages or build tools (${build.slice(0, 6).map((v) => v.name).join(', ')}${build.length > 6 ? '…' : ''})`);
    if (!shipped.length && !build.length) pass(area, `${name}: no critical or high vulnerabilities`);
  }
}

const run = async () => {
  console.log(`Security audit of ${SITE}\n`);
  await headers().catch((e) => fail('headers', e.message));
  await exposedFiles().catch((e) => fail('exposed files', e.message));
  const key = await bundles().catch((e) => fail('javascript', e.message));
  if (SITE === 'https://orary.app') {
    await backendClosed().catch((e) => fail('backend (no session)', e.message));
    await authSettings(key).catch((e) => warn('sign-in', e.message));
  }
  if (!process.env.SKIP_DEPS) dependencies();

  const icon = { pass: '✓', warn: '!', FAIL: '✗' };
  let area = '';
  for (const r of results) {
    if (r.area !== area) { area = r.area; console.log(`\n${area}`); }
    console.log(`  ${icon[r.level]} ${r.message}`);
  }
  const fails = results.filter((r) => r.level === 'FAIL').length;
  const warns = results.filter((r) => r.level === 'warn').length;
  console.log(`\n${fails} failing, ${warns} warnings, ${results.length - fails - warns} passing`);
  process.exit(fails ? 1 : 0);
};

run();
