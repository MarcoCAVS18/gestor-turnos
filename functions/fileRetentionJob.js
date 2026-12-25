// functions/fileRetentionJob.js
// The daily job behind scheduledPayslipFileRetention: gathers who has payslip
// files in the cloud and applies fileRetention.decide to each. Firebase is
// passed in (db, bucket, auth), so it runs against emulators in tests.

const fileRetention = require('./fileRetention');

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Firestore Timestamp | Date | ISO string → ms (or null). */
const toMillis = (v) => {
  if (!v) return null;
  if (typeof v.toMillis === 'function') return v.toMillis();
  const t = new Date(v).getTime();
  return Number.isNaN(t) ? null : t;
};

// config/automations: server-only (no rule matches it), written by adminSetAutomation
const automationsRef = (db) => db.collection('config').doc('automations');

const RETENTION_MAX_EMAILS = 300; // per run; the rest go the next day
const lastActiveOf = (authUser) => Math.max(
  ...[authUser.metadata.lastRefreshTime, authUser.metadata.lastSignInTime, authUser.metadata.creationTime]
    .map((v) => toMillis(v) || 0)
);

/**
 * Once a day: warns, reminds and finally deletes the cloud payslip files of
 * people who stopped using Orary or whose Premium ended (fileRetention.js).
 * Only the files go; the payslip figures stay. Nothing is deleted unless the
 * first email went out. FILE_RETENTION_DRY_RUN=true only logs what it would do.
 */
async function runPayslipFileRetention({ db, bucket, auth, emailService, FieldValue, now = Date.now(), dryRun = process.env.FILE_RETENTION_DRY_RUN === 'true', pauseMs = 600 }) {
  const summary = { users: 0, warned: 0, reminded: 0, deleted: 0, cancelled: 0, skipped: 0, failed: 0, dryRun };

  // The admin switch (Admin → Comms): off, nothing is sent or deleted
  const configRef = automationsRef(db);
  const config = (await configRef.get()).get('fileRetention') || {};
  if (config.enabled !== true) {
    console.log('payslipFileRetention: off (Admin → Comms)');
    return { ...summary, disabled: true };
  }

  // Who has files in the cloud, and how many
  const [files] = await bucket.getFiles({ prefix: 'payslip-files/' });
  const counts = new Map();
  files.forEach((f) => {
    const [, uid, name] = f.name.split('/');
    if (uid && name) counts.set(uid, (counts.get(uid) || 0) + 1);
  });

  // A notice running for someone who has no files any more: close it
  const noticed = await db.collection('users').where('fileRetention.deleteAt', '>', 0).get();
  for (const d of noticed.docs) {
    if (counts.has(d.id)) continue;
    if (!dryRun) await d.ref.update({ fileRetention: FieldValue.delete() }).catch(() => {});
    summary.cancelled += 1;
  }

  const uids = [...counts.keys()];
  summary.users = uids.length;
  const template = emailService.loadTemplate('file-retention.html');
  let emails = 0;

  for (let i = 0; i < uids.length; i += 100) {
    const chunk = uids.slice(i, i + 100);
    const [authResult, userDocs] = await Promise.all([
      auth.getUsers(chunk.map((uid) => ({ uid }))),
      db.getAll(...chunk.map((uid) => db.collection('users').doc(uid))),
    ]);
    const authById = new Map(authResult.users.map((u) => [u.uid, u]));

    for (const userDoc of userDocs) {
      const uid = userDoc.id;
      const authUser = authById.get(uid);
      const email = authUser?.email;
      // A deleted account is cleaned by cleanupDeletedUser; without an address
      // nobody can be warned, so nothing is deleted
      if (!authUser || !email || !userDoc.exists) { summary.skipped += 1; continue; }

      const data = userDoc.data();
      const state = data.fileRetention || {};
      const sub = data.subscription || null;
      const premiumValid = fileRetention.isPremiumValid(sub, now);
      // First day seen lapsed without a known end date: remembered from here
      const lapsedSince = premiumValid ? null : (state.lapsedSince ?? null);
      const endedAt = fileRetention.premiumEndedAt(sub, now, lapsedSince);
      const decision = fileRetention.decide({ lastActiveAt: lastActiveOf(authUser), premiumEndedAt: endedAt, state, now });

      const base = {};
      if (!premiumValid && endedAt !== null) base.lapsedSince = state.lapsedSince ?? endedAt;
      // The whole map is replaced; empty values are left out (Firestore refuses undefined)
      const save = (extra) => {
        if (dryRun) return Promise.resolve();
        const next = Object.fromEntries(Object.entries({ ...base, ...extra }).filter(([, v]) => v !== undefined && v !== null));
        return userDoc.ref.update({ fileRetention: Object.keys(next).length ? next : FieldValue.delete() });
      };

      try {
        if (decision.action === 'none') {
          // Keep the lapsed date (or drop it after a renewal)
          if ((base.lapsedSince ?? null) !== (state.lapsedSince ?? null)) await save({ ...state, lapsedSince: base.lapsedSince });
          continue;
        }
        if (decision.action === 'cancel') {
          await save({});
          summary.cancelled += 1;
          continue;
        }
        if (decision.action === 'warn' || decision.action === 'remind') {
          if (emails >= RETENTION_MAX_EMAILS) { summary.skipped += 1; continue; }
          const built = fileRetention.buildRetentionEmail({
            template, fill: emailService.fillTemplate,
            kind: decision.action, reason: decision.reason, deleteAt: decision.deleteAt,
            fileCount: counts.get(uid), language: data.settings?.language, displayName: data.displayName || authUser.displayName,
          });
          if (!dryRun) {
            await emailService.sendEmail({ to: email, subject: built.subject, html: built.html });
            emails += 1;
            await pause(pauseMs); // Resend: 2 requests/second
          }
          await save(decision.action === 'warn'
            ? { reason: decision.reason, warnedAt: now, deleteAt: decision.deleteAt, remindedAt: null }
            : { ...state, remindedAt: now });
          summary[decision.action === 'warn' ? 'warned' : 'reminded'] += 1;
          continue;
        }
        if (decision.action === 'delete') {
          if (!dryRun) {
            await bucket.deleteFiles({ prefix: `payslip-files/${uid}/` });
            // The payslips no longer have a cloud copy to point at
            const payslips = await db.collection('payslips').where('userId', '==', uid).get();
            const withSlot = payslips.docs.filter((p) => Number.isInteger(p.get('fileSlot')));
            for (let j = 0; j < withSlot.length; j += 400) {
              const batch = db.batch();
              withSlot.slice(j, j + 400).forEach((p) => batch.update(p.ref, { fileSlot: null }));
              await batch.commit();
            }
          }
          await save({ reason: decision.reason, deletedAt: now });
          summary.deleted += 1;
        }
      } catch (err) {
        summary.failed += 1;
        console.error(`payslipFileRetention ${uid} (${decision.action}) failed:`, err.message);
      }
      if (dryRun && decision.action !== 'none') console.log(`payslipFileRetention dry run: ${uid} → ${decision.action} (${decision.reason || '-'})`);
    }
  }

  console.log(`payslipFileRetention: ${JSON.stringify(summary)}`);
  // Shown in Admin → Comms next to the switch
  await configRef.set({ fileRetention: { lastRun: { at: now, ...summary } } }, { merge: true });
  return summary;
}

/**
 * Turning the job off cancels the notices in progress, so turning it back on
 * starts everyone over with a fresh 30-day notice instead of deleting on a
 * date that passed while it was off. Returns how many were cancelled.
 */
async function cancelPendingNotices({ db, FieldValue }) {
  const snap = await db.collection('users').where('fileRetention.deleteAt', '>', 0).get();
  for (let i = 0; i < snap.docs.length; i += 400) {
    const batch = db.batch();
    snap.docs.slice(i, i + 400).forEach((d) => {
      const lapsedSince = d.get('fileRetention.lapsedSince');
      batch.update(d.ref, { fileRetention: lapsedSince ? { lapsedSince } : FieldValue.delete() });
    });
    await batch.commit();
  }
  return snap.size;
}

module.exports = { runPayslipFileRetention, cancelPendingNotices, automationsRef };
