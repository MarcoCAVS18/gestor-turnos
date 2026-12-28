// e2e/pdf.spec.mjs — the two PDF libraries, in a real browser:
//  - pdf.js reads an uploaded payslip (e2e/fixtures/sample-payslip.pdf, an
//    invented one made with jsPDF by make-payslip.cjs)
//  - "Ajustar al recibo" moves the payslip's Saturday hours onto the shifts
//  - jsPDF builds the Premium report the user downloads
import { readFileSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test, expect } from '@playwright/test';
import { USERS } from './env.mjs';
import { PROJECT, PORTS } from './env.mjs';
import { signIn, settle, watch } from './helpers.mjs';

// Each device runs this with the same user: clear their payslips first, or
// the second upload is (rightly) treated as a duplicate.
function testDb() {
  process.env.FIRESTORE_EMULATOR_HOST = `127.0.0.1:${PORTS.firestore}`;
  const admin = createRequire(import.meta.url)('firebase-admin');
  const app = admin.apps.length ? admin.app() : admin.initializeApp({ projectId: PROJECT });
  return app.firestore();
}

async function clearPayslips(uid) {
  const snap = await testDb().collection('payslips').where('userId', '==', uid).get();
  await Promise.all(snap.docs.map((d) => d.ref.delete()));
}

// The sample payslip's period (1–16 Dec 2026 as read) with 46 h on weekdays
// only: the 8 h of Saturday it pays are on no shift. Test emulator only.
const PERIOD = ['2026-12-01', '2026-12-16'];
const WEEKDAY_SHIFTS = [
  ['2026-12-01', '08:00', '16:00'], ['2026-12-02', '08:00', '16:00'], ['2026-12-03', '08:00', '16:00'],
  ['2026-12-04', '08:00', '16:00'], ['2026-12-07', '08:00', '16:00'], ['2026-12-08', '09:00', '15:00'],
];
async function weekdaysOnly(uid) {
  const db = testDb();
  const snap = await db.collection('shifts').where('userId', '==', uid).get();
  await Promise.all(snap.docs
    .filter((d) => (d.get('startDate') >= PERIOD[0] && d.get('startDate') <= PERIOD[1]))
    .map((d) => d.ref.delete()));
  await Promise.all(WEEKDAY_SHIFTS.map(([date, startTime, endTime]) => db.collection('shifts').add({
    userId: uid, workId: 'prem-cafe', type: 'regular', date, startDate: date, endDate: date, startTime, endTime,
    crossesMidnight: false, hadBreak: false, breakMinutes: 0, createdAt: new Date(), updatedAt: new Date(),
  })));
}
async function shiftsInPeriod(uid) {
  const snap = await testDb().collection('shifts').where('userId', '==', uid).get();
  return snap.docs.map((d) => d.data()).filter((s) => s.startDate >= PERIOD[0] && s.startDate <= PERIOD[1]);
}

test.describe.configure({ mode: 'serial' });

// The devices share the premium user's payslip and shifts, and run in
// parallel workers: one device at a time goes through this file.
const LOCK = new URL('./.results/pdf-spec.lock', import.meta.url);
test.beforeAll(async () => {
  test.setTimeout(600_000);
  for (;;) {
    try {
      mkdirSync(LOCK, { recursive: false });
      return;
    } catch {
      // a lock left by a run that was killed
      try { if (Date.now() - statSync(LOCK).mtimeMs > 600_000) rmSync(LOCK, { recursive: true, force: true }); } catch { /* gone */ }
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
});
test.afterAll(() => rmSync(LOCK, { recursive: true, force: true }));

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

test('"Ajustar al recibo" puts the payslip\'s Saturday hours on the shifts', async ({ page }) => {
  const seen = watch(page);
  await weekdaysOnly(USERS.premium.uid);
  await signIn(page, USERS.premium);
  await page.goto('/statistics/payslips/calculations');
  await settle(page);
  await expect(page.getByText(/El recibo paga 8 h de fin de semana/)).toBeVisible({ timeout: 30_000 });

  await page.getByRole('button', { name: 'Ajustar al recibo' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Turnos nuevos')).toBeVisible();
  await expect(dialog.getByText('08:00–12:00')).toHaveCount(2); // Saturdays 5 and 12, 4 h each
  await expect(dialog.getByText('Turnos más cortos')).toBeVisible();
  expect(await shiftsInPeriod(USERS.premium.uid)).toHaveLength(WEEKDAY_SHIFTS.length); // nothing saved yet

  await dialog.getByRole('button', { name: 'Ajustar turnos' }).click();
  await expect(page.getByText(/El recibo paga 8 h de fin de semana/)).toHaveCount(0, { timeout: 20_000 });

  const after = await shiftsInPeriod(USERS.premium.uid);
  const hours = (s) => { const [a, b] = [s.startTime, s.endTime].map((t) => t.split(':').map(Number)); return (b[0] * 60 + b[1] - a[0] * 60 - a[1]) / 60; };
  const saturdays = after.filter((s) => ['2026-12-05', '2026-12-12'].includes(s.startDate));
  expect(saturdays.reduce((sum, s) => sum + hours(s), 0), 'Saturday hours as on the payslip').toBe(8);
  expect(after.reduce((sum, s) => sum + hours(s), 0), 'total hours as on the payslip').toBe(46);
  expect(seen.errors).toEqual([]);
});

test('jsPDF builds the report a Premium user downloads', async ({ page }) => {
  const seen = watch(page);
  await signIn(page, USERS.premium);
  await page.goto('/dashboard');
  await settle(page);
  // The card opens on last month, which the seed (26 days back) doesn't reach
  // at the end of a month: pick every shift instead.
  const button = page.getByRole('button', { name: /descargar reporte/i });
  const period = page.locator('select:has(option[value="lastFinancialYear"])');
  // on phones "Más de tu trabajo" starts closed
  const more = page.getByRole('button', { name: /más de tu trabajo/i });
  await expect(more).toBeVisible();
  if ((await more.getAttribute('aria-expanded')) === 'false') await more.click();
  await period.selectOption('all');
  await button.scrollIntoViewIfNeeded();
  const [download] = await Promise.all([page.waitForEvent('download', { timeout: 30_000 }), button.click()]);
  const bytes = readFileSync(await download.path());
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  expect(bytes.length).toBeGreaterThan(3000);
  expect(seen.errors).toEqual([]);
});
