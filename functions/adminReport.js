// functions/adminReport.js
// Builds the /admin report from raw collections. Pure (no Firestore, no Auth):
// index.js fetches the data and calls buildAdminReport, tests feed it fixtures.
//
// Two outputs:
//   report   → aggregates only, no personal data. Safe to copy/share.
//   userRows → one row per user (email, name…). Shown in /admin only.
//
// Admin accounts (custom claim `admin`) are left out of every metric so the
// owner's own testing doesn't skew small numbers; they still appear in userRows.

const DAY = 24 * 60 * 60 * 1000;
const WEEK = 7 * DAY;
const REPORT_VERSION = 1;
const WEEKS_BACK = 12;
const COHORT_WEEKS = 8;

/** Firestore Timestamp | Date | ISO string | number → epoch ms (or null). */
const toMs = (v) => {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v.toMillis === 'function') return v.toMillis();
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.getTime();
  if (typeof v === 'object' && typeof v._seconds === 'number') return v._seconds * 1000;
  const t = Date.parse(v);
  return Number.isNaN(t) ? null : t;
};

/** Monday 00:00 UTC of the week containing `ms`. */
const weekStart = (ms) => {
  const d = new Date(ms);
  const day = (d.getUTCDay() + 6) % 7; // Monday = 0
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day);
};
const isoDay = (ms) => new Date(ms).toISOString().slice(0, 10);

const pct = (part, total) => (total > 0 ? Math.round((part / total) * 1000) / 10 : null);

/** { key: count } sorted by count desc → [{ key, count, pct }]. */
const ranked = (counts, total) =>
  Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
    .map(([key, count]) => ({ key, count, pct: pct(count, total) }));

const tally = (items, keyFn) => {
  const out = {};
  items.forEach((it) => {
    const keys = [].concat(keyFn(it)).filter((k) => k !== undefined && k !== null && k !== '');
    keys.forEach((k) => { out[k] = (out[k] || 0) + 1; });
  });
  return out;
};

/** Counts per week for the last `weeks` weeks (oldest first, current week last). */
const weeklySeries = (timestamps, now, weeks = WEEKS_BACK) => {
  const current = weekStart(now);
  const series = Array.from({ length: weeks }, (_, i) => ({ week: isoDay(current - (weeks - 1 - i) * WEEK), count: 0 }));
  const first = current - (weeks - 1) * WEEK;
  timestamps.forEach((ms) => {
    if (ms === null || ms < first || ms > now) return;
    const idx = Math.floor((weekStart(ms) - first) / WEEK);
    if (series[idx]) series[idx].count += 1;
  });
  return series;
};

const groupBy = (items, key) => {
  const map = new Map();
  items.forEach((it) => {
    const k = it[key];
    if (!k) return;
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(it);
  });
  return map;
};

const subscriptionStatus = (u) => {
  const s = u.subscription || {};
  if (s.status) return s.status;
  return s.isPremium ? 'active' : 'free';
};
const isPaying = (u) => {
  const s = u.subscription || {};
  return Boolean(s.stripeSubscriptionId) && ['active', 'cancelling', 'past_due'].includes(s.status);
};

/**
 * @param {object} data
 * @param {number} data.now
 * @param {object[]} data.users        users/{uid} docs as { id, ...fields }
 * @param {object[]} data.authUsers    { uid, providers[], emailVerified, disabled, createdAt, lastSignInAt, lastActiveAt, admin }
 * @param {object[]} data.shifts       { userId, type, isLive, createdAt }
 * @param {object[]} data.works        { userId, type, archived, australia88Eligible }
 * @param {object[]} data.liveSessions { userId, createdAt }
 * @param {object[]} data.payslips     { userId, createdAt }
 * @param {object[]} data.feedback     { rating, status, createdAt }
 * @param {object[]} data.announcements { createdAt, subject, recipients, sent, failed, optedOut }
 * @param {number}   data.trialRecords count
 * @param {number}   data.sharedWorks  count
 * @param {object}   [data.stripe]     summary from Stripe (or { error })
 */
function buildAdminReport(data) {
  const now = data.now || Date.now();
  const authById = new Map((data.authUsers || []).map((a) => [a.uid, a]));
  const adminIds = new Set((data.authUsers || []).filter((a) => a.admin).map((a) => a.uid));
  const keep = (row) => !adminIds.has(row.userId);

  const users = (data.users || []).filter((u) => !adminIds.has(u.id));
  const shifts = (data.shifts || []).filter(keep);
  const works = (data.works || []).filter(keep);
  const liveSessions = (data.liveSessions || []).filter(keep);
  const payslips = (data.payslips || []).filter(keep);
  const total = users.length;

  const shiftsByUser = groupBy(shifts, 'userId');
  const worksByUser = groupBy(works, 'userId');
  const liveByUser = groupBy(liveSessions, 'userId');
  const payslipsByUser = groupBy(payslips, 'userId');

  const signupMs = (u) => toMs(u.createdAt) ?? toMs(authById.get(u.id)?.createdAt);
  const lastActiveMs = (u) => {
    const a = authById.get(u.id);
    return Math.max(toMs(a?.lastActiveAt) || 0, toMs(a?.lastSignInAt) || 0) || null;
  };
  const shiftTimes = (uid) => (shiftsByUser.get(uid) || []).map((s) => toMs(s.createdAt)).filter((t) => t !== null);
  const within = (ms, days) => ms !== null && now - ms <= days * DAY;

  // ── Users ──────────────────────────────────────────────────────────────
  const signups = users.map(signupMs);
  const onboarded = users.filter((u) => u.onboarding?.completedAt || u.demoDone);
  const usersReport = {
    total,
    new7d: signups.filter((ms) => within(ms, 7)).length,
    new30d: signups.filter((ms) => within(ms, 30)).length,
    new90d: signups.filter((ms) => within(ms, 90)).length,
    signupsByWeek: weeklySeries(signups, now),
    emailVerified: users.filter((u) => authById.get(u.id)?.emailVerified).length,
    disabled: users.filter((u) => authById.get(u.id)?.disabled).length,
    byProvider: ranked(tally(users, (u) => authById.get(u.id)?.providers || []), total),
    byCountry: ranked(tally(users, (u) => u.settings?.holidayCountry || 'unset'), total),
    byLanguage: ranked(tally(users, (u) => (u.settings?.language ? String(u.settings.language).slice(0, 2) : 'unset')), total),
    byCurrency: ranked(tally(users, (u) => u.settings?.currencyCode || 'unset'), total),
    onboarding: {
      completed: onboarded.length,
      completedPct: pct(onboarded.length, total),
      byPurpose: ranked(tally(users, (u) => u.onboarding?.purposes || []), onboarded.length),
      byEndStep: ranked(tally(users, (u) => u.onboarding?.endedAt), onboarded.length),
    },
  };

  // ── Activity ───────────────────────────────────────────────────────────
  const active = (days) => users.filter((u) => within(lastActiveMs(u), days)).length;
  const logging = (days) => users.filter((u) => shiftTimes(u.id).some((ms) => within(ms, days))).length;
  const activity = {
    // "Active" = the app refreshed the user's session (opened it) in the window.
    active1d: active(1),
    active7d: active(7),
    active30d: active(30),
    // "Logging" = created at least one shift in the window (real usage).
    logging7d: logging(7),
    logging30d: logging(30),
    stickiness: pct(active(1), active(30)), // DAU / MAU
    activeByWeek: weeklySeries(users.map(lastActiveMs), now),
  };

  // ── Activation funnel ──────────────────────────────────────────────────
  const withWork = users.filter((u) => (worksByUser.get(u.id) || []).length > 0).length;
  const withShift = users.filter((u) => shiftTimes(u.id).length > 0).length;
  const with5 = users.filter((u) => shiftTimes(u.id).length >= 5).length;
  const with20 = users.filter((u) => shiftTimes(u.id).length >= 20).length;
  const funnelSteps = [
    ['signedUp', total],
    ['onboarded', onboarded.length],
    ['createdWork', withWork],
    ['firstShift', withShift],
    ['fiveShifts', with5],
    ['twentyShifts', with20],
    ['logging30d', activity.logging30d],
  ];
  const funnel = funnelSteps.map(([step, count], i) => ({
    step,
    count,
    pctOfSignups: pct(count, total),
    pctOfPrevious: i === 0 ? null : pct(count, funnelSteps[i - 1][1]),
  }));

  // ── Retention cohorts (signup week × weeks after with ≥1 shift created) ──
  const currentWeek = weekStart(now);
  const cohorts = Array.from({ length: COHORT_WEEKS }, (_, i) => {
    const start = currentWeek - (COHORT_WEEKS - 1 - i) * WEEK;
    const members = users.filter((u) => {
      const ms = signupMs(u);
      return ms !== null && weekStart(ms) === start;
    });
    const weeksElapsed = Math.floor((currentWeek - start) / WEEK);
    const retained = Array.from({ length: weeksElapsed + 1 }, (_, k) => {
      const from = start + k * WEEK;
      const to = from + WEEK;
      const n = members.filter((u) => shiftTimes(u.id).some((ms) => ms >= from && ms < to)).length;
      return { week: k, users: n, pct: pct(n, members.length) };
    });
    return { cohort: isoDay(start), size: members.length, retained };
  });

  // ── Usage ──────────────────────────────────────────────────────────────
  const shiftCreated = shifts.map((s) => toMs(s.createdAt));
  const featureUsers = (pred) => {
    const n = users.filter(pred).length;
    return { users: n, pct: pct(n, total) };
  };
  const usage = {
    shifts: {
      total: shifts.length,
      last7d: shiftCreated.filter((ms) => within(ms, 7)).length,
      last30d: shiftCreated.filter((ms) => within(ms, 30)).length,
      delivery: shifts.filter((s) => s.type === 'delivery').length,
      fromLiveMode: shifts.filter((s) => s.isLive).length,
      perLoggingUser30d: activity.logging30d
        ? Math.round((shiftCreated.filter((ms) => within(ms, 30)).length / activity.logging30d) * 10) / 10
        : null,
      byWeek: weeklySeries(shiftCreated, now),
    },
    works: {
      total: works.length,
      archived: works.filter((w) => w.archived).length,
      delivery: works.filter((w) => w.type === 'delivery').length,
      visaEligible: works.filter((w) => w.australia88Eligible).length,
      perUser: withWork ? Math.round((works.length / withWork) * 10) / 10 : null,
    },
    liveSessions: {
      total: liveSessions.length,
      last30d: liveSessions.filter((s) => within(toMs(s.createdAt), 30)).length,
    },
    payslips: { total: payslips.length, last30d: payslips.filter((p) => within(toMs(p.createdAt), 30)).length },
    sharedWorksActive: data.sharedWorks ?? null,
    features: {
      visaTracker: featureUsers((u) => (worksByUser.get(u.id) || []).some((w) => w.australia88Eligible)),
      delivery: featureUsers((u) => u.settings?.deliveryEnabled || (worksByUser.get(u.id) || []).some((w) => w.type === 'delivery')),
      liveMode: featureUsers((u) => (liveByUser.get(u.id) || []).length > 0),
      payslips: featureUsers((u) => (payslipsByUser.get(u.id) || []).length > 0),
      dailyReminder: featureUsers((u) => u.settings?.dailyReminderEnabled),
      autoHolidays: featureUsers((u) => u.settings?.useAutoHolidays),
      darkTheme: featureUsers((u) => u.settings?.themeMode === 'dark'),
      emailOptOut: featureUsers((u) => u.settings?.emailAnnouncements === false),
    },
    visa: {
      byYear: ranked(tally(users.filter((u) => (worksByUser.get(u.id) || []).some((w) => w.australia88Eligible)),
        (u) => `year${u.settings?.australia88VisaYear || 1}`), null),
      bySubclass: ranked(tally(users.filter((u) => u.settings?.australia88Subclass), (u) => u.settings.australia88Subclass), null),
    },
  };

  // ── Revenue ────────────────────────────────────────────────────────────
  const statuses = tally(users, subscriptionStatus);
  const paying = users.filter(isPaying).length;
  const revenue = {
    byStatus: ranked(statuses, total),
    paying,
    manualGrants: users.filter((u) => u.subscription?.manualGrant).length,
    trialsStarted: data.trialRecords ?? null,
    trialToPaid: pct(paying, data.trialRecords || 0),
    payingPctOfUsers: pct(paying, total),
    stripe: data.stripe || null,
  };

  // ── Feedback & emails ──────────────────────────────────────────────────
  const fb = data.feedback || [];
  const rated = fb.filter((f) => typeof f.rating === 'number' && f.rating > 0);
  const feedback = {
    total: fb.length,
    pending: fb.filter((f) => (f.status || 'pending') === 'pending').length,
    approved: fb.filter((f) => f.status === 'approved').length,
    averageRating: rated.length ? Math.round((rated.reduce((a, f) => a + f.rating, 0) / rated.length) * 10) / 10 : null,
    byRating: [5, 4, 3, 2, 1].map((r) => ({ rating: r, count: rated.filter((f) => f.rating === r).length })),
  };
  const announcements = (data.announcements || [])
    .map((a) => ({
      date: toMs(a.createdAt) ? isoDay(toMs(a.createdAt)) : null,
      subject: a.subject || '',
      audience: a.segment?.audience || 'all',
      filters: [...(a.segment?.countries || []), ...(a.segment?.languages || [])],
      recipients: a.recipients ?? null,
      sent: a.sent ?? null,
      failed: a.failed ?? null,
      optedOut: a.optedOut ?? null,
    }))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));

  // ── Per-user rows (personal data: /admin screen only) ─────────────────
  const userRows = (data.users || []).map((u) => {
    const a = authById.get(u.id) || {};
    const times = shiftTimes(u.id);
    return {
      id: u.id,
      email: u.email || a.email || null,
      displayName: u.displayName || null,
      isAdmin: adminIds.has(u.id),
      providers: a.providers || [],
      emailVerified: Boolean(a.emailVerified),
      createdAt: signupMs(u),
      lastActiveAt: lastActiveMs(u),
      country: u.settings?.holidayCountry || null,
      language: u.settings?.language ? String(u.settings.language).slice(0, 2) : null,
      onboarded: Boolean(u.onboarding?.completedAt || u.demoDone),
      works: (worksByUser.get(u.id) || []).length,
      shifts: times.length,
      shifts30d: times.filter((ms) => within(ms, 30)).length,
      lastShiftAt: times.length ? Math.max(...times) : null,
      visa: (worksByUser.get(u.id) || []).some((w) => w.australia88Eligible),
      plan: u.subscription?.isPremium ? 'premium' : 'free',
      status: subscriptionStatus(u),
      manualGrant: Boolean(u.subscription?.manualGrant),
      hasStripeSubscription: Boolean(u.subscription?.stripeSubscriptionId),
    };
  });

  return {
    report: {
      version: REPORT_VERSION,
      generatedAt: new Date(now).toISOString(),
      excludedAdminAccounts: adminIds.size,
      users: usersReport,
      activity,
      funnel,
      cohorts,
      usage,
      revenue,
      feedback,
      announcements,
      dataSizes: {
        users: (data.users || []).length,
        shifts: (data.shifts || []).length,
        works: (data.works || []).length,
        liveSessions: (data.liveSessions || []).length,
        payslips: (data.payslips || []).length,
        feedback: fb.length,
      },
    },
    userRows,
  };
}

module.exports = { buildAdminReport, weekStart, toMs, weeklySeries, REPORT_VERSION };
