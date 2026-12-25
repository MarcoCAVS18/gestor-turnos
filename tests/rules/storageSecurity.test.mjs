// tests/rules/storageSecurity.test.mjs
// Attacks on the Storage rules outside payslip PDFs (those are in
// payslipFiles.test.mjs): profile photos, public assets, unknown paths.
//   npm run test:rules

import { readFileSync } from 'node:fs';
import { test, before, after, beforeEach } from 'node:test';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const SVG = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>');

let env;
const st = (uid) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).storage();
const put = (uid, p, data = PNG, contentType = 'image/png') => st(uid).ref(p).put(data, { contentType });

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-orary-rules',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
    storage: { rules: readFileSync('storage.rules', 'utf8') },
  });
});
after(() => env.cleanup());

beforeEach(async () => {
  await env.clearStorage();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await ctx.storage().ref('profile-photos/alice/profile_1.png').put(PNG, { contentType: 'image/png' });
    await ctx.storage().ref('assets/logo.png').put(PNG, { contentType: 'image/png' });
  });
});

test('profile photos: only the owner reads, writes or deletes', async () => {
  for (const who of ['mallory', null]) {
    await assertFails(st(who).ref('profile-photos/alice/profile_1.png').getMetadata());
    await assertFails(put(who, 'profile-photos/alice/profile_2.png'));
    await assertFails(put(who, 'profile-photos/alice/profile_1.png'));
    await assertFails(st(who).ref('profile-photos/alice/profile_1.png').delete());
    await assertFails(st(who).ref('profile-photos/alice').listAll());
  }
  await assertSucceeds(st('alice').ref('profile-photos/alice/profile_1.png').getMetadata());
  await assertSucceeds(put('alice', 'profile-photos/alice/profile_2.png'));
});

test('profile photos: only real image types, sizes and names', async () => {
  await assertFails(put('alice', 'profile-photos/alice/x.png', SVG, 'image/svg+xml'));
  await assertFails(put('alice', 'profile-photos/alice/x.svg', SVG, 'image/svg+xml'));
  await assertFails(put('alice', 'profile-photos/alice/x.html', PNG, 'text/html'));
  await assertFails(put('alice', 'profile-photos/alice/x.png', PNG, 'text/html'));
  await assertFails(put('alice', 'profile-photos/alice/x.png.html', PNG));
  await assertFails(put('alice', 'profile-photos/alice/sub/x.png'));
  await assertFails(put('alice', 'profile-photos/alice/..%2Fmallory%2Fx.png'));
  await assertFails(put('alice', 'profile-photos/alice/x.png', new Uint8Array(5 * 1024 * 1024 + 1)));
  for (const type of ['image/jpeg', 'image/gif', 'image/webp']) {
    await assertSucceeds(put('alice', `profile-photos/alice/ok.${type.split('/')[1]}`, PNG, type));
  }
});

test('public assets are read-only, and unknown paths are closed', async () => {
  await assertSucceeds(st(null).ref('assets/logo.png').getMetadata());
  await assertFails(put('alice', 'assets/logo.png'));
  await assertFails(put('alice', 'assets/new.png'));
  await assertFails(put('alice', 'anything/alice/x.png'));
  await assertFails(put('alice', 'alice/x.png'));
  await assertFails(st('alice').ref('').listAll());
});
