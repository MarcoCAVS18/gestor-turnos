// e2e/helpers.mjs — what every e2e test uses: sign in, watch the page for
// errors and injected code, and the checks that apply to every screen.
import { readFileSync } from 'node:fs';
import { expect } from '@playwright/test';

// Console messages already explained in known-issues.json (_console / _consoleWhy)
const KNOWN_CONSOLE = JSON.parse(readFileSync(new URL('./known-issues.json', import.meta.url), 'utf8'))._console || [];

/** Accept cookies before any page script runs, so the banner never covers the UI. */
export async function prepare(page) {
  await page.addInitScript(() => {
    try { localStorage.setItem('orary_cookie_consent', 'declined'); } catch { /* private mode */ }
  });
}

/**
 * Starts watching a page: uncaught errors, console.error, and any dialog
 * (alert() from an injected payload). Call before the first goto.
 */
export function watch(page) {
  const problems = { errors: [], dialogs: [] };
  page.on('pageerror', (e) => problems.errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text();
    // Noise that is not ours: dev-server and emulator warnings, blocked trackers
    if (/Download the React DevTools|emulator|ERR_BLOCKED_BY_CLIENT|googletagmanager|recaptcha|favicon|Failed to load resource: the server responded with a status of 404/i.test(text)) return;
    if (KNOWN_CONSOLE.some((m) => text.includes(m))) return;
    problems.errors.push(`console: ${text.slice(0, 300)}`);
  });
  page.on('dialog', async (d) => { problems.dialogs.push(d.message()); await d.dismiss(); });
  return problems;
}

export async function signIn(page, user) {
  await prepare(page);
  await page.goto('/login');
  await page.locator('#email').fill(user.email);
  await page.locator('#password').fill(user.password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/\/dashboard/, { timeout: 30_000 });
}

/** Lets lazy screens and Firestore listeners settle. */
// (not networkidle: Firestore keeps a connection open, so it never comes)
export async function settle(page) {
  await page.waitForLoadState('domcontentloaded');
  await page.locator('[data-splash]').first().waitFor({ state: 'detached', timeout: 30_000 }).catch(() => {});
  await page.waitForTimeout(1200);
}

/** No payload ran and none became real markup. */
export async function expectNoXss(page, where) {
  const state = await page.evaluate(() => ({
    ran: window.__xss || 0,
    img: document.querySelectorAll('img[src="x"]').length,
    svg: [...document.querySelectorAll('svg')].filter((s) => s.getAttribute('onload')).length,
    js: [...document.querySelectorAll('a[href]')].filter((a) => /^\s*javascript:/i.test(a.getAttribute('href'))).length,
    script: [...document.querySelectorAll('script')].filter((s) => /__xss/.test(s.textContent)).length,
  }));
  expect(state, `injected code on ${where}`).toEqual({ ran: 0, img: 0, svg: 0, js: 0, script: 0 });
}

/**
 * Text a user should never see: untranslated keys (statistics.hours.title),
 * placeholders left in ({{name}}, %NAME%), and broken values.
 */
export async function visibleTextProblems(page) {
  const text = await page.evaluate(() => document.body.innerText);
  const problems = [];
  const keys = (text.match(/\b[a-z][a-zA-Z0-9]+(\.[a-zA-Z0-9_]+){2,}\b/g) || [])
    .filter((k) => !/\.(app|com|au|org|net|io|test|local|pdf|csv|png|jpg|json|html|xlsx)$/.test(k) && !/^\d/.test(k) && !/^(e|i)\.g\./.test(k));
  if (keys.length) problems.push(`untranslated keys: ${[...new Set(keys)].slice(0, 5).join(', ')}`);
  const left = text.match(/\{\{[^}]+\}\}|%[A-Z_]{3,}%/g);
  if (left) problems.push(`placeholders left: ${[...new Set(left)].slice(0, 5).join(', ')}`);
  const broken = text.match(/\bNaN\b|\bundefined\b|\[object Object\]|\bInfinity\b/g);
  if (broken) problems.push(`broken values: ${[...new Set(broken)].join(', ')}`);
  return problems;
}

/** Elements wider than the screen (the usual "it overflows on my phone" bug). */
export async function overflow(page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth <= vw + 1) return null;
    const culprits = [...document.querySelectorAll('body *')]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.right > vw + 1 && getComputedStyle(el).position !== 'fixed';
      })
      .filter((el, _, all) => !all.some((o) => o !== el && o.contains(el)))
      .slice(0, 3)
      .map((el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? `.${el.className.split(' ').slice(0, 2).join('.')}` : ''} (right ${Math.round(el.getBoundingClientRect().right)}px > ${vw}px)`);
    return `page is ${document.documentElement.scrollWidth}px wide on a ${vw}px screen: ${culprits.join('; ')}`;
  });
}
