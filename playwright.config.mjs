// playwright.config.mjs — the e2e tester: npm run test:e2e
// Starts its own emulators (demo project, test ports) and its own dev server
// on :3001 pointed at them, seeds known users (e2e/seed.mjs) and drives the
// real app in Chromium (desktop + phone) and WebKit (Safari's engine, phone).
import { defineConfig, devices } from '@playwright/test';
import { PROJECT, PORTS, BASE_URL } from './e2e/env.mjs';

const webEnv = [
  'BROWSER=none',
  `PORT=${PORTS.web}`,
  'REACT_APP_USE_EMULATOR=true',
  `REACT_APP_FIREBASE_PROJECT_ID=${PROJECT}`,
  `REACT_APP_EMULATOR_AUTH_PORT=${PORTS.auth}`,
  `REACT_APP_EMULATOR_FIRESTORE_PORT=${PORTS.firestore}`,
  `REACT_APP_EMULATOR_FUNCTIONS_PORT=${PORTS.functions}`,
  `REACT_APP_EMULATOR_STORAGE_PORT=${PORTS.storage}`,
].join(' ');

export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.spec.mjs',
  outputDir: 'e2e/.results',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 2,
  retries: 0,
  reporter: [['list'], ['html', { outputFolder: 'e2e/.report', open: 'never' }]],
  globalSetup: './e2e/global-setup.mjs',
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'es-AR',
    timezoneId: 'Australia/Sydney',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 860 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'iphone', use: { ...devices['iPhone 13'] } },
  ],
  webServer: [
    {
      command: `node tests/functions/fake-env.mjs && firebase emulators:start --config firebase.rules-test.json --project ${PROJECT} --only auth,firestore,functions,storage`,
      url: `http://127.0.0.1:${PORTS.auth}/`,
      timeout: 180_000,
      reuseExistingServer: true,
      // let firebase stop its Java emulators; a hard kill leaves them running
      gracefulShutdown: { signal: 'SIGINT', timeout: 20_000 },
    },
    {
      command: `npm run gen:build-info && npm run prepare:ocr && ${webEnv} npx react-scripts start`,
      url: BASE_URL,
      timeout: 240_000,
      reuseExistingServer: true,
    },
  ],
});
