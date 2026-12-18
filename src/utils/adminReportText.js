// src/utils/adminReportText.js
// The /admin report as plain Markdown, to paste into a chat or a doc.
// Aggregates only: the report object has no personal data by construction
// (functions/adminReport.js). Labels stay in English on purpose: it's a data
// export with a stable format, not UI.

const n = (v) => (v === null || v === undefined ? '—' : typeof v === 'number' ? v.toLocaleString('en-US') : String(v));
const p = (v) => (v === null || v === undefined ? '—' : `${v}%`);
const money = (obj) => {
  const entries = Object.entries(obj || {});
  return entries.length ? entries.map(([c, v]) => `${v.toFixed(2)} ${c}`).join(' + ') : '0';
};

const table = (headers, rows) => [
  `| ${headers.join(' | ')} |`,
  `| ${headers.map(() => '---').join(' | ')} |`,
  ...rows.map((r) => `| ${r.map(n).join(' | ')} |`),
].join('\n');

const breakdown = (items, limit = 10) =>
  table(['Value', 'Users', '%'], (items || []).slice(0, limit).map((i) => [i.key, i.count, p(i.pct)]));

const series = (items) => (items || []).map((w) => `${w.week.slice(5)}: ${w.count}`).join(' · ');

export const adminReportToMarkdown = (r) => {
  if (!r) return '';
  const u = r.users;
  const a = r.activity;
  const us = r.usage;
  const rev = r.revenue;
  const s = rev.stripe;

  return [
    `# Orary admin report — ${r.generatedAt}`,
    `Report v${r.version} · admin accounts excluded: ${r.excludedAdminAccounts} · built in ${n(r.durationMs)} ms${r.errors?.length ? ` · errors: ${r.errors.join('; ')}` : ''}`,
    '',
    '## Users',
    table(['Total', 'New 7d', 'New 30d', 'New 90d', 'Email verified', 'Onboarded'],
      [[u.total, u.new7d, u.new30d, u.new90d, u.emailVerified, `${u.onboarding.completed} (${p(u.onboarding.completedPct)})`]]),
    '',
    `Signups by week: ${series(u.signupsByWeek)}`,
    '',
    '### By country', breakdown(u.byCountry),
    '', '### By language', breakdown(u.byLanguage),
    '', '### By sign-in provider', breakdown(u.byProvider),
    '', '### Onboarding purpose', breakdown(u.onboarding.byPurpose),
    '',
    '## Activity',
    table(['Active 1d', 'Active 7d', 'Active 30d', 'DAU/MAU', 'Logging 7d', 'Logging 30d'],
      [[a.active1d, a.active7d, a.active30d, p(a.stickiness), a.logging7d, a.logging30d]]),
    '"Active" = opened the app (session refreshed). "Logging" = created at least one shift.',
    '',
    '## Activation funnel',
    table(['Step', 'Users', '% of signups', '% of previous'], r.funnel.map((f) => [f.step, f.count, p(f.pctOfSignups), p(f.pctOfPrevious)])),
    '',
    '## Retention (users who logged a shift N weeks after signup week)',
    table(['Cohort', 'Size', ...Array.from({ length: 8 }, (_, i) => `W${i}`)],
      r.cohorts.map((c) => [c.cohort, c.size, ...Array.from({ length: 8 }, (_, i) => (c.retained[i] ? p(c.retained[i].pct) : ''))])),
    '',
    '## Usage',
    table(['Shifts', '7d', '30d', 'Delivery', 'From Live Mode', 'Per logging user (30d)'],
      [[us.shifts.total, us.shifts.last7d, us.shifts.last30d, us.shifts.delivery, us.shifts.fromLiveMode, us.shifts.perLoggingUser30d]]),
    `Shifts by week: ${series(us.shifts.byWeek)}`,
    '',
    table(['Jobs', 'Archived', 'Delivery', 'Visa-eligible', 'Per user', 'Live sessions (30d)', 'Payslips (30d)', 'Active shared links'],
      [[us.works.total, us.works.archived, us.works.delivery, us.works.visaEligible, us.works.perUser,
        `${n(us.liveSessions.total)} (${n(us.liveSessions.last30d)})`, `${n(us.payslips.total)} (${n(us.payslips.last30d)})`, us.sharedWorksActive]]),
    '',
    '### Feature adoption',
    table(['Feature', 'Users', '%'], Object.entries(us.features).map(([k, v]) => [k, v.users, p(v.pct)])),
    '',
    '## Revenue',
    table(['Paying (Stripe)', 'Manual grants', 'Trials started', 'Trial → paid', 'Paying % of users'],
      [[rev.paying, rev.manualGrants, rev.trialsStarted, p(rev.trialToPaid), p(rev.payingPctOfUsers)]]),
    '',
    '### Subscription status', breakdown(rev.byStatus),
    '',
    s && !s.error
      ? `Stripe (${s.livemode ? 'live' : 'TEST'}): MRR ${money(s.mrr)} · revenue 30d ${money(s.revenue30d)} · 90d ${money(s.revenue90d)} · active ${s.subscriptions.active}, trialing ${s.subscriptions.trialing}, past due ${s.subscriptions.past_due}, cancelling ${s.subscriptions.cancelAtPeriodEnd} · failed charges 30d ${s.failedCharges30d}`
      : 'Stripe: not available',
    '',
    '## Feedback',
    `Total ${n(r.feedback.total)} · pending ${n(r.feedback.pending)} · approved ${n(r.feedback.approved)} · average rating ${n(r.feedback.averageRating)}`,
    '',
    '## Announcement emails',
    r.announcements.length
      ? table(['Date', 'Subject', 'Audience', 'Recipients', 'Sent', 'Failed', 'Opted out'],
        r.announcements.map((e) => [e.date, e.subject, [e.audience, ...(e.filters || [])].join(' '), e.recipients, e.sent, e.failed, e.optedOut]))
      : 'None sent.',
    '',
  ].join('\n');
};
