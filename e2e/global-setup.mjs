// Seeds the e2e emulators once per run (the web servers are already up).
import seed from './seed.mjs';

export default async function globalSetup() {
  await seed();
}
