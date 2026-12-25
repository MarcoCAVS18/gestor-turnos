// tests/functions/fake-env.mjs
// Writes functions/.env.demo-orary-rules before the security emulators start.
// The emulator reads it on top of functions/.env, so the real Resend key and
// unsubscribe secret are replaced by fakes: no test can ever send a real
// email. The file is git-ignored (functions/.env*).
import { writeFileSync } from 'node:fs';

writeFileSync(new URL('../../functions/.env.demo-orary-rules', import.meta.url), [
  '# Written by tests/functions/fake-env.mjs for npm run test:security. Fake values only.',
  'RESEND_API_KEY=',
  'UNSUBSCRIBE_SECRET=test-unsubscribe-secret',
  'CRON_SECRET=test-cron-secret',
  'STRIPE_WEBHOOK_SECRET=whsec_test_fake',
  'STRIPE_SECRET_KEY=sk_test_fake_not_a_real_key',
  '',
].join('\n'));
