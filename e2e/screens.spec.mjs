// e2e/screens.spec.mjs — every screen, on desktop, an Android phone and an
// iPhone (WebKit): no JS errors, nothing wider than the screen, no
// untranslated keys or "NaN", contrast and accessibility (axe), and a
// screenshot of each in e2e/.results/screens/ to look at.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { USERS } from './env.mjs';
import { prepare, watch, signIn, settle, visibleTextProblems, overflow } from './helpers.mjs';

const PUBLIC = ['/', '/es', '/fr', '/login', '/register', '/forgot-password', '/faq', '/australia-88', '/blog', '/es/blog', '/es/blog/working-holiday-visa-evidence-payslips', '/es/blog/track-88-days-working-holiday-visa', '/privacy', '/terms'];
const APP = [
  '/dashboard', '/works', '/shifts', '/calendar', '/statistics', '/statistics/hours', '/statistics/weekly', '/statistics/monthly',
  '/statistics/payslips', '/statistics/payslips/calculations', '/statistics/australia88', '/more', '/settings', '/integrations',
  '/premium', '/about', '/support',
];

// Known debt (e2e/known-issues.json): accessibility findings already reported
// and waiting for a decision. They show as annotations in the report instead
// of failing; anything new on a screen fails. Remove an entry once it's fixed.
const KNOWN = JSON.parse(readFileSync(new URL('./known-issues.json', import.meta.url), 'utf8'));
const isKnown = (route, problem) => {
  const rule = (problem.match(/^axe ([\w-]+):/) || [])[1];
  return Boolean(rule && (KNOWN[route] || []).includes(rule));
};

/** Fails on new problems; known ones become annotations. */
function report(route, problems, testInfo) {
  const known = problems.filter((p) => isKnown(route, p));
  for (const p of known) testInfo.annotations.push({ type: 'known issue', description: p });
  expect(problems.filter((p) => !known.includes(p)), route).toEqual([]);
}

const shotName = (route) => (route === '/' ? 'home' : route.slice(1).replace(/\//g, '_'));
// e2e/.results/screens/<device>/<screen>.png (outputDir is emptied at the start of each run)
const shotPath = (project, route) => fileURLToPath(new URL(`./.results/screens/${project}/${shotName(route)}.png`, import.meta.url));

async function check(page, seen, route, testInfo) {
  await settle(page);
  const problems = [...seen.errors.splice(0)];
  problems.push(...await visibleTextProblems(page));
  const wide = await overflow(page);
  if (wide) problems.push(wide);
  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .disableRules(['region']) // landmarks: advisory
    .exclude('[aria-hidden="true"]') // decorative mockups, hidden from screen readers
    .analyze();
  const serious = axe.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
  for (const v of serious) {
    const n = v.nodes[0];
    const d = n?.any?.[0]?.data;
    const colors = d?.contrastRatio ? ` ${d.fgColor} on ${d.bgColor} = ${d.contrastRatio}:1 (needs ${d.expectedContrastRatio})` : '';
    const text = n?.html?.replace(/<[^>]+>/g, '').trim().slice(0, 40);
    problems.push(`axe ${v.id}: ${v.nodes.length}× ${n?.target?.join(' ')}${colors}${text ? ` «${text}»` : ''}`);
  }
  await page.screenshot({ path: shotPath(testInfo.project.name, route), fullPage: true });
  return problems;
}

test.describe('public pages', () => {
  for (const route of PUBLIC) {
    test(route, async ({ page }, testInfo) => {
      const seen = watch(page);
      await prepare(page);
      await page.goto(route);
      report(route, await check(page, seen, route, testInfo), testInfo);
    });
  }
});

test.describe('app screens (Premium user)', () => {
  let page;
  let seen;
  test.beforeAll(async ({ browser }, testInfo) => {
    const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch, locale, timezoneId, baseURL } = testInfo.project.use;
    const context = await browser.newContext({ viewport, userAgent, deviceScaleFactor, isMobile, hasTouch, locale, timezoneId, baseURL });
    page = await context.newPage();
    seen = watch(page);
    await signIn(page, USERS.premium);
  });
  test.afterAll(() => page?.context().close());

  for (const route of APP) {
    test(route, async ({}, testInfo) => { // eslint-disable-line no-empty-pattern
      await page.goto(route);
      report(route, await check(page, seen, route, testInfo), testInfo);
    });
  }
});
