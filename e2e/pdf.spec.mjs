// e2e/pdf.spec.mjs — the two PDF libraries, in a real browser:
//  - pdf.js reads an uploaded payslip (e2e/fixtures/sample-payslip.pdf, an
//    invented one made with jsPDF by make-payslip.cjs)
//  - jsPDF builds the Premium report the user downloads
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect } from '@playwright/test';
import { USERS } from './env.mjs';
import { PROJECT, PORTS } from './env.mjs';
import { signIn, settle, watch } from './helpers.mjs';

// Each device runs this with the same user: clear their payslips first, or
// the second upload is (rightly) treated as a duplicate.
async function clearPayslips(uid) {
  process.env.FIRESTORE_EMULATOR_HOST = `127.0.0.1:${PORTS.firestore}`;
  const admin = createRequire(import.meta.url)('firebase-admin');
  const app = admin.apps.length ? admin.app() : admin.initializeApp({ projectId: PROJECT });
  const snap = await app.firestore().collection('payslips').where('userId', '==', uid).get();
  await Promise.all(snap.docs.map((d) => d.ref.delete()));
}

test.describe.configure({ mode: 'serial' }); // devices share the premium user's payslips

test('pdf.js reads an uploaded payslip and draws it in Calculations', async ({ page }) => {
  const seen = watch(page);
  await clearPayslips(USERS.premium.uid);
  await signIn(page, USERS.premium);
  await page.goto('/statistics/payslips');
  await settle(page);
  await page.locator('input[type="file"][accept*="pdf"]').first().setInputFiles('e2e/fixtures/sample-payslip.pdf');
  await expect(page.getByText(/1\.440,00|1,440\.00/).first()).toBeVisible({ timeout: 30_000 });
  // the detected values (hours) are open on desktop; phones show the summary line
  if (!test.info().project.use.isMobile) await expect(page.getByText('46 h', { exact: false }).first()).toBeVisible();

  // ...and draws it in Calculations, from the copy kept on the device. Wait
  // until that copy is saved: reloading right after the upload can cut the
  // save short (noted in the audit, low).
  await expect.poll(() => page.evaluate(() => new Promise((resolve) => {
    const req = indexedDB.open('orary-payslip-files', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('files');
    req.onsuccess = () => {
      const r = req.result.transaction('files').objectStore('files').count();
      r.onsuccess = () => { req.result.close(); resolve(r.result); };
      r.onerror = () => resolve(0);
    };
    req.onerror = () => resolve(0);
  })), { timeout: 20_000, message: 'the payslip file is saved on the device' }).toBeGreaterThan(0);
  await page.goto('/statistics/payslips/calculations');
  await settle(page);
  const canvas = page.locator('canvas').first();
  // on phones the viewer is behind "Ver el recibo"
  const open = page.getByRole('button', { name: /ver el recibo/i });
  if (await open.isVisible().catch(() => false)) await open.click();
  await expect(canvas).toBeVisible({ timeout: 30_000 });
  const painted = await canvas.evaluate((c) => {
    const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height);
    let dark = 0;
    for (let i = 0; i < data.length; i += 16) if (data[i] < 128 && data[i + 3] > 0) dark += 1;
    return { w: c.width, h: c.height, dark };
  });
  expect(painted.w, 'canvas has a size').toBeGreaterThan(100);
  expect(painted.dark, 'the payslip text was drawn').toBeGreaterThan(50);
  expect(seen.errors).toEqual([]);
});

test('jsPDF builds the report a Premium user downloads', async ({ page }) => {
  const seen = watch(page);
  await signIn(page, USERS.premium);
  await page.goto('/dashboard');
  await settle(page);
  // on phones "Más de tu trabajo" starts closed
  const button = page.getByRole('button', { name: /descargar reporte/i });
  if (!(await button.isVisible())) await page.getByRole('button', { name: /más de tu trabajo/i }).click();
  await button.scrollIntoViewIfNeeded();
  const [download] = await Promise.all([page.waitForEvent('download', { timeout: 30_000 }), button.click()]);
  const bytes = readFileSync(await download.path());
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  expect(bytes.length).toBeGreaterThan(3000);
  expect(seen.errors).toEqual([]);
});
