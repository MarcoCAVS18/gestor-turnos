// e2e/security.spec.mjs — the app, attacked from the browser.
//  - Stored XSS: the attacker's data (job, shifts, payslip, name) is full of
//    payloads; every screen they can see, and the pages anyone can open
//    (share link, landing reviews), must show them as plain text.
//  - Access: private screens without a session, /admin as a normal user.
//  - Session: signing out really ends it.
import { test, expect } from '@playwright/test';
import { USERS, SHARE_TOKEN } from './env.mjs';
import { prepare, watch, signIn, settle, expectNoXss } from './helpers.mjs';

const APP_ROUTES = [
  '/dashboard', '/works', '/shifts', '/calendar', '/statistics', '/statistics/hours', '/statistics/weekly',
  '/statistics/monthly', '/statistics/payslips', '/statistics/payslips/calculations', '/statistics/australia88',
  '/more', '/settings', '/integrations', '/premium', '/support',
];
const PRIVATE_ROUTES = ['/dashboard', '/works', '/shifts', '/calendar', '/statistics', '/settings', '/admin', '/integrations', '/delete-account', '/clear-everything'];

test.describe('stored XSS', () => {
  test('the attacker\'s own data never runs on any screen', async ({ page }) => {
    test.setTimeout(5 * 60_000); // 16 screens
    const seen = watch(page);
    await signIn(page, USERS.attacker);
    for (const route of APP_ROUTES) {
      await page.goto(route);
      await settle(page);
      await expectNoXss(page, route);
    }
    // the payloads did reach the screen (as text), so the test looked at them
    await page.goto('/works');
    await settle(page);
    await expect(page.getByText('onerror=', { exact: false }).first()).toBeVisible();
    expect(seen.dialogs, 'no alert() from a payload').toEqual([]);
  });

  test('a share link with payloads is safe to open, signed out and signed in', async ({ page }) => {
    const seen = watch(page);
    await prepare(page);
    await page.goto(`/share/${SHARE_TOKEN}`);
    await settle(page);
    await expectNoXss(page, 'share link, signed out');
    // signed out it asks to sign in and shows none of the shared data
    await expect(page.getByText('onerror=', { exact: false })).toHaveCount(0);

    await signIn(page, USERS.free);
    await page.goto(`/share/${SHARE_TOKEN}`);
    await settle(page);
    await expectNoXss(page, 'share link, signed in');
    await expect(page.getByText('onerror=', { exact: false }).first(), 'the payload is on the page, as text').toBeVisible();
    expect(seen.dialogs).toEqual([]);
  });

  test('a review with payloads is safe on the landing', async ({ page }) => {
    const seen = watch(page);
    await prepare(page);
    await page.goto('/');
    await settle(page);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await settle(page);
    await expectNoXss(page, 'landing');
    // the review carousel only shows when there are enough reviews; note whether it was tested
    const shown = await page.getByText('onerror=', { exact: false }).count();
    test.info().annotations.push({ type: 'review on landing', description: shown ? 'payload shown as text' : 'carousel not shown (too few reviews)' });
    expect(seen.dialogs).toEqual([]);
  });
});

test.describe('access', () => {
  for (const route of PRIVATE_ROUTES) {
    test(`${route} without a session goes to sign-in, showing nothing private`, async ({ page }) => {
      test.setTimeout(90_000);
      await prepare(page);
      await page.goto(route);
      // the guard waits for auth to answer; WebKit against the emulator can be slow under load
      await page.waitForURL((u) => /^\/(login|es|fr)?$/.test(u.pathname), { timeout: 45_000 });
      await expect(page.locator('#email'), 'the sign-in form, not the private screen').toBeVisible();
    });
  }

  test('/admin as a normal user sends them back, and the admin report is never fetched', async ({ page }) => {
    const adminCalls = [];
    page.on('request', (r) => { if (/admin[A-Z]\w+/.test(r.url())) adminCalls.push(r.url()); });
    await signIn(page, USERS.free);
    await page.goto('/admin');
    await page.waitForURL((u) => u.pathname === '/dashboard', { timeout: 45_000 });
    await settle(page);
    expect(adminCalls).toEqual([]);
  });

  test('signing out ends the session: private screens are closed again', async ({ page }) => {
    test.setTimeout(120_000);
    await signIn(page, USERS.free);
    await page.goto('/settings');
    await settle(page);
    const signOut = page.getByRole('button', { name: /cerrar sesión|sign out|log out|se déconnecter/i }).first();
    await signOut.click();
    const confirm = page.getByRole('button', { name: /cerrar sesión|sign out|se déconnecter|confirmar|sí/i }).last();
    if (await confirm.isVisible().catch(() => false)) await confirm.click();
    await page.waitForURL((u) => !/\/settings/.test(u.pathname), { timeout: 15_000 });
    await page.goto('/dashboard');
    await page.waitForURL((u) => u.pathname !== '/dashboard', { timeout: 45_000 });
  });
});
