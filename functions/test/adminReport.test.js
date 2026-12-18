const { describe, it } = require('node:test');
const assert = require('node:assert');
const { buildAdminReport, weekStart, weeklySeries } = require('../adminReport');

const NOW = Date.UTC(2026, 11, 17, 12); // Thursday 17 Dec 2026
const DAY = 86400000;
const ago = (days) => new Date(NOW - days * DAY);

const fixture = () => ({
  now: NOW,
  users: [
    { id: 'admin', email: 'a@x.com', createdAt: ago(200), settings: {} },
    { id: 'u1', email: 'u1@x.com', createdAt: ago(3), demoDone: true, onboarding: { completedAt: ago(3), purposes: ['visa', 'hourly'], endedAt: 'done' },
      settings: { holidayCountry: 'AU', language: 'es-AR', deliveryEnabled: false, australia88VisaYear: 1 }, subscription: { isPremium: true, status: 'trialing' } },
    { id: 'u2', email: 'u2@x.com', createdAt: ago(40), settings: { holidayCountry: 'SE', language: 'en', emailAnnouncements: false },
      subscription: { isPremium: true, status: 'active', stripeSubscriptionId: 'sub_1' } },
    { id: 'u3', email: 'u3@x.com', createdAt: ago(10), settings: { holidayCountry: 'AU' }, subscription: { isPremium: true, manualGrant: true, status: 'active' } },
  ],
  authUsers: [
    { uid: 'admin', admin: true, providers: ['password'], lastActiveAt: ago(0) },
    { uid: 'u1', providers: ['google.com'], emailVerified: true, lastActiveAt: ago(0.5) },
    { uid: 'u2', providers: ['password'], lastActiveAt: ago(20) },
    { uid: 'u3', providers: ['google.com'], emailVerified: true, lastActiveAt: ago(60) },
  ],
  shifts: [
    { userId: 'admin', createdAt: ago(1) },
    ...Array.from({ length: 6 }, (_, i) => ({ userId: 'u1', type: 'regular', createdAt: ago(i * 0.4) })),
    { userId: 'u2', type: 'delivery', isLive: true, createdAt: ago(35) },
  ],
  works: [
    { userId: 'u1', type: 'regular', australia88Eligible: true },
    { userId: 'u2', type: 'delivery' },
    { userId: 'admin', type: 'regular' },
  ],
  liveSessions: [{ userId: 'u2', createdAt: ago(35) }],
  payslips: [],
  feedback: [{ rating: 5, status: 'approved' }, { rating: 3, status: 'pending' }],
  announcements: [{ createdAt: ago(5), subject: 'Hi', recipients: 3, sent: 3, failed: 0, optedOut: 1 }],
  trialRecords: 2,
  sharedWorks: 0,
});

describe('buildAdminReport', () => {
  const { report, userRows } = buildAdminReport(fixture());

  it('leaves admin accounts out of the metrics but lists them', () => {
    assert.strictEqual(report.excludedAdminAccounts, 1);
    assert.strictEqual(report.users.total, 3);
    assert.strictEqual(report.usage.shifts.total, 7);
    assert.strictEqual(userRows.find((r) => r.id === 'admin').isAdmin, true);
  });

  it('counts signups and activity windows', () => {
    assert.strictEqual(report.users.new7d, 1);
    assert.strictEqual(report.users.new30d, 2);
    assert.strictEqual(report.activity.active1d, 1);
    assert.strictEqual(report.activity.active30d, 2);
    assert.strictEqual(report.activity.logging30d, 1);
  });

  it('builds the activation funnel', () => {
    const step = (s) => report.funnel.find((f) => f.step === s).count;
    assert.strictEqual(step('signedUp'), 3);
    assert.strictEqual(step('createdWork'), 2);
    assert.strictEqual(step('firstShift'), 2);
    assert.strictEqual(step('fiveShifts'), 1);
  });

  it('breaks users down by country and language', () => {
    assert.deepStrictEqual(report.users.byCountry[0], { key: 'AU', count: 2, pct: 66.7 });
    assert.strictEqual(report.users.byLanguage.find((l) => l.key === 'es').count, 1);
    assert.strictEqual(report.users.byLanguage.find((l) => l.key === 'unset').count, 1); // not 'un'
  });

  it('only counts Stripe subscriptions as paying', () => {
    assert.strictEqual(report.revenue.paying, 1);
    assert.strictEqual(report.revenue.manualGrants, 1);
    assert.strictEqual(report.revenue.trialToPaid, 50);
  });

  it('keeps personal data out of the report', () => {
    const text = JSON.stringify(report);
    assert.doesNotMatch(text, /@x\.com/);
    assert.doesNotMatch(text, /u1|u2|u3/);
  });

  it('puts this week last in the weekly series', () => {
    const series = report.users.signupsByWeek;
    assert.strictEqual(series.length, 12);
    assert.strictEqual(series[11].week, '2026-12-14');
    assert.strictEqual(series[11].count, 1);
  });

  it('measures cohorts by week after signup', () => {
    const cohort = report.cohorts.find((c) => c.cohort === '2026-12-14');
    assert.strictEqual(cohort.size, 1);
    assert.deepStrictEqual(cohort.retained[0], { week: 0, users: 1, pct: 100 });
  });

  it('averages ratings and lists emails', () => {
    assert.strictEqual(report.feedback.averageRating, 4);
    assert.strictEqual(report.announcements[0].subject, 'Hi');
    assert.strictEqual(report.announcements[0].sent, 3);
  });
});

describe('week helpers', () => {
  it('starts weeks on Monday UTC', () => {
    assert.strictEqual(new Date(weekStart(NOW)).toISOString().slice(0, 10), '2026-12-14');
  });
  it('ignores timestamps outside the window', () => {
    const s = weeklySeries([NOW - 400 * DAY, NOW + DAY, NOW], NOW, 4);
    assert.strictEqual(s.reduce((a, w) => a + w.count, 0), 1);
  });
});
