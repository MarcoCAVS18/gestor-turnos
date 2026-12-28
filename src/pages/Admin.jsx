// src/pages/Admin.jsx
// Admin-only panel: the full product report (users, activity, funnel,
// retention, usage, revenue), user management, announcement emails and review
// moderation. The report is built server-side by the adminGetReport function.
// Gated by the `admin` custom claim plus a fresh sign-in on every visit;
// firestore.rules and the functions enforce it server-side too.

import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Shield, RefreshCw, Copy, Check, Download } from 'lucide-react';
import {
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  EmailAuthProvider,
  GoogleAuthProvider,
} from 'firebase/auth';
import { auth } from '../services/firebase';
import { useAuth } from '../contexts/AuthContext';
import useAdminReport from '../hooks/useAdminReport';
import { setUserPremiumStatus } from '../services/firebaseService';
import { adminReportToMarkdown } from '../utils/adminReportText';
import PageHeader from '../components/layout/PageHeader';
import ConfirmActionModal from '../components/modals/ConfirmActionModal';
import SegmentedControl from '../components/ui/SegmentedControl';
import StatTile from '../components/ui/StatTile';
import AnnouncementComposer from '../components/admin/AnnouncementComposer';
import BroadcastComposer from '../components/admin/BroadcastComposer';
import AdminPanel from '../components/admin/AdminPanel';
import WeeklyBars from '../components/admin/WeeklyBars';
import BreakdownList from '../components/admin/BreakdownList';
import FunnelTable from '../components/admin/FunnelTable';
import CohortTable from '../components/admin/CohortTable';
import UsersTable from '../components/admin/UsersTable';
import FeedbackModeration from '../components/admin/FeedbackModeration';
import AnnouncementLog from '../components/admin/AnnouncementLog';
import AutomationSwitch from '../components/admin/AutomationSwitch';
import AdminAuditLog from '../components/admin/AdminAuditLog';

const TABS = ['overview', 'users', 'usage', 'revenue', 'comms', 'audit'];
const PROVIDERS = { password: 'Email', 'google.com': 'Google', 'apple.com': 'Apple' };

const num = (v) => (v === null || v === undefined ? '—' : Number(v).toLocaleString());
const pct = (v) => (v === null || v === undefined ? '—' : `${v}%`);
const money = (obj) => {
  const entries = Object.entries(obj || {});
  return entries.length ? entries.map(([c, v]) => `${v.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${c}`).join(' + ') : '0';
};

const KpiGrid = ({ children }) => <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">{children}</div>;

const Admin = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { isAdmin, loading: authLoading, currentUser } = useAuth();

  // Require a fresh sign-in every time this page is entered, even though the
  // user already has an active session — the panel can grant Premium and
  // manage users, so it gets its own step-up auth on top of the `admin`
  // custom claim check below.
  const [reauthed, setReauthed] = useState(false);
  const [reAuthBusy, setReAuthBusy] = useState(false);
  const [reAuthError, setReAuthError] = useState(null);

  const { report, automations, userRows, feedbackItems, auditLog, loading, error, load, patchUser, patchFeedback, patchAutomation } = useAdminReport();
  const [busyUserId, setBusyUserId] = useState(null);
  const [copied, setCopied] = useState(false);
  const [params, setParams] = useSearchParams();
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'overview';

  useEffect(() => {
    if (isAdmin && reauthed) load();
  }, [isAdmin, reauthed, load]);

  const names = useMemo(() => {
    const make = (type) => {
      try { return new Intl.DisplayNames([i18n.language], { type }); } catch { return null; }
    };
    return { region: make('region'), language: make('language') };
  }, [i18n.language]);

  // Redirect non-admins once auth has resolved.
  if (!authLoading && !isAdmin) return <Navigate to="/dashboard" replace />;

  const handleAdminReauth = async (e, reAuthData) => {
    e.preventDefault();
    if (!currentUser) return;

    setReAuthBusy(true);
    setReAuthError(null);
    try {
      if (reAuthData?.isGoogleUser) {
        await reauthenticateWithPopup(auth.currentUser, new GoogleAuthProvider());
      } else {
        const credential = EmailAuthProvider.credential(currentUser.email, reAuthData?.password || '');
        await reauthenticateWithCredential(auth.currentUser, credential);
      }
      // Force a fresh ID token so auth_time is current server-side too —
      // the Cloud Function re-checks it independently of this client gate.
      await auth.currentUser.getIdToken(true);
      setReauthed(true);
    } catch (err) {
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setReAuthError(t('admin.reauth.wrongPassword'));
      } else if (err.code === 'auth/popup-closed-by-user') {
        setReAuthError(t('admin.reauth.popupClosed'));
      } else if (err.code === 'auth/popup-blocked') {
        setReAuthError(t('admin.reauth.popupBlocked'));
      } else {
        setReAuthError(err.message || t('admin.reauth.genericError'));
      }
    } finally {
      setReAuthBusy(false);
    }
  };

  // Block all admin content — including the data fetch above — until the
  // user re-proves their identity for this visit.
  if (!authLoading && isAdmin && !reauthed) {
    return (
      <div className="px-4 py-6">
        <ConfirmActionModal
          isOpen
          onClose={() => navigate('/dashboard', { replace: true })}
          onConfirm={handleAdminReauth}
          loading={reAuthBusy}
          variant="admin-reauth"
          reAuthError={reAuthError}
        />
      </div>
    );
  }

  const label = {
    country: (k) => (k === 'unset' ? t('admin.report.unset') : names.region?.of(k) || k),
    language: (k) => (k === 'unset' ? t('admin.report.unset') : names.language?.of(k) || k),
    provider: (k) => PROVIDERS[k] || k,
    plain: (k) => (k === 'unset' ? t('admin.report.unset') : k),
  };

  const setTab = (next) => setParams((prev) => {
    const p = new URLSearchParams(prev);
    p.set('tab', next);
    return p;
  }, { replace: true });

  const togglePremium = async (u) => {
    const grant = u.plan !== 'premium';
    const name = u.displayName || u.email || u.id;
    if (!window.confirm(t(grant ? 'admin.users.confirmGrant' : 'admin.users.confirmRevoke', { name }))) return;
    setBusyUserId(u.id);
    try {
      await setUserPremiumStatus(u.id, grant);
      patchUser(u.id, { plan: grant ? 'premium' : 'free', status: grant ? 'active' : 'cancelled', manualGrant: grant });
    } catch (err) {
      window.alert(err?.message || t('admin.users.actionError'));
    } finally {
      setBusyUserId(null);
    }
  };

  const copyReport = async () => {
    await navigator.clipboard.writeText(adminReportToMarkdown(report));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const downloadReport = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orary-report-${report.generatedAt.slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const r = report;
  const stripe = r?.revenue.stripe;
  const btn = 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';

  return (
    <div className="space-y-5 px-4 py-6 pb-32">
      <PageHeader title={t('admin.title')} subtitle={t('admin.subtitle')} icon={Shield} />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SegmentedControl
          fit
          ariaLabel={t('admin.title')}
          value={tab}
          onChange={setTab}
          options={TABS.map((k) => ({ value: k, label: t(`admin.report.tabs.${k}`) }))}
        />
        <div className="flex flex-wrap items-center gap-2">
          {r && (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t('admin.report.generated', { time: new Date(r.generatedAt).toLocaleString(i18n.language), ms: r.durationMs })}
            </span>
          )}
          <button type="button" onClick={load} disabled={loading} className={btn}>
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> {t('admin.usage.refresh')}
          </button>
          <button type="button" onClick={copyReport} disabled={!r} className={btn} title={t('admin.report.copyHint')}>
            {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? t('admin.report.copied') : t('admin.report.copy')}
          </button>
          <button type="button" onClick={downloadReport} disabled={!r} className={btn}>
            <Download size={13} /> JSON
          </button>
        </div>
      </div>

      {(error || r?.errors?.length > 0) && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-300">
          {error === 'admin-google-required' ? t('admin.report.googleRequired') : t('admin.error')}
          {error !== 'admin-google-required' && (
            <span className="mt-1 block font-mono text-xs opacity-80">{error || r.errors.join(' · ')}</span>
          )}
        </div>
      )}

      {!r && loading && <p className="text-sm text-slate-400">{t('admin.report.loading')}</p>}

      {r && tab === 'overview' && (
        <>
          <KpiGrid>
            <StatTile label={t('admin.report.kpi.users')} hint={t('admin.report.kpi.new30', { n: r.users.new30d })}>{num(r.users.total)}</StatTile>
            <StatTile label={t('admin.report.kpi.active7')} hint={t('admin.report.kpi.active30', { n: r.activity.active30d })}>{num(r.activity.active7d)}</StatTile>
            <StatTile label={t('admin.report.kpi.logging30')} hint={t('admin.report.kpi.logging7', { n: r.activity.logging7d })}>{num(r.activity.logging30d)}</StatTile>
            <StatTile label={t('admin.report.kpi.stickiness')} hint={t('admin.report.kpi.stickinessHint')}>{pct(r.activity.stickiness)}</StatTile>
            <StatTile label={t('admin.report.kpi.shifts30')} hint={t('admin.report.kpi.total', { n: num(r.usage.shifts.total) })}>{num(r.usage.shifts.last30d)}</StatTile>
            <StatTile label={t('admin.report.kpi.paying')} hint={stripe && !stripe.error ? `MRR ${money(stripe.mrr)}` : t('admin.report.kpi.manual', { n: r.revenue.manualGrants })}>{num(r.revenue.paying)}</StatTile>
          </KpiGrid>
          <div className="grid gap-4 lg:grid-cols-3">
            <AdminPanel title={t('admin.report.charts.signups')}><WeeklyBars series={r.users.signupsByWeek} /></AdminPanel>
            <AdminPanel title={t('admin.report.charts.active')} note={t('admin.report.charts.activeNote')}><WeeklyBars series={r.activity.activeByWeek} /></AdminPanel>
            <AdminPanel title={t('admin.report.charts.shifts')}><WeeklyBars series={r.usage.shifts.byWeek} /></AdminPanel>
          </div>
          <AdminPanel title={t('admin.report.funnel.title')} note={t('admin.report.funnel.note')}>
            <FunnelTable funnel={r.funnel} />
          </AdminPanel>
        </>
      )}

      {r && tab === 'users' && (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <AdminPanel title={t('admin.report.breakdown.country')}><BreakdownList items={r.users.byCountry} labelFor={label.country} /></AdminPanel>
            <AdminPanel title={t('admin.report.breakdown.language')}><BreakdownList items={r.users.byLanguage} labelFor={label.language} /></AdminPanel>
            <AdminPanel title={t('admin.report.breakdown.provider')} note={t('admin.report.breakdown.verified', { n: r.users.emailVerified })}>
              <BreakdownList items={r.users.byProvider} labelFor={label.provider} />
            </AdminPanel>
            <AdminPanel title={t('admin.report.breakdown.purpose')} note={t('admin.report.breakdown.onboarded', { n: r.users.onboarding.completed, pct: pct(r.users.onboarding.completedPct) })}>
              <BreakdownList items={r.users.onboarding.byPurpose} labelFor={(k) => t(`welcome.purpose.${k}.title`, k)} />
            </AdminPanel>
          </div>
          <AdminPanel title={t('admin.users.title')} note={t('admin.report.users.note', { n: r.excludedAdminAccounts })}>
            <UsersTable users={userRows} onTogglePremium={togglePremium} busyId={busyUserId} />
          </AdminPanel>
        </>
      )}

      {r && tab === 'usage' && (
        <>
          <KpiGrid>
            <StatTile label={t('admin.report.usage.shifts')} hint={t('admin.report.usage.perUser', { n: num(r.usage.shifts.perLoggingUser30d) })}>{num(r.usage.shifts.total)}</StatTile>
            <StatTile label={t('admin.report.usage.delivery')} hint={t('admin.report.usage.live', { n: num(r.usage.shifts.fromLiveMode) })}>{num(r.usage.shifts.delivery)}</StatTile>
            <StatTile label={t('admin.report.usage.works')} hint={t('admin.report.usage.archived', { n: num(r.usage.works.archived) })}>{num(r.usage.works.total)}</StatTile>
            <StatTile label={t('admin.report.usage.visaJobs')}>{num(r.usage.works.visaEligible)}</StatTile>
            <StatTile label={t('admin.report.usage.liveSessions')} hint={t('admin.report.kpi.last30', { n: num(r.usage.liveSessions.last30d) })}>{num(r.usage.liveSessions.total)}</StatTile>
            <StatTile label={t('admin.report.usage.payslips')} hint={t('admin.report.kpi.last30', { n: num(r.usage.payslips.last30d) })}>{num(r.usage.payslips.total)}</StatTile>
          </KpiGrid>
          <div className="grid gap-4 lg:grid-cols-3">
            <AdminPanel title={t('admin.report.features.title')} note={t('admin.report.features.note')}>
              <BreakdownList
                items={Object.entries(r.usage.features).map(([key, v]) => ({ key, count: v.users, pct: v.pct })).sort((a, b) => b.count - a.count)}
                labelFor={(k) => t(`admin.report.features.${k}`)}
                limit={10}
              />
            </AdminPanel>
            <AdminPanel className="lg:col-span-2" title={t('admin.report.cohorts.title')} note={t('admin.report.cohorts.note')}>
              <CohortTable cohorts={r.cohorts} />
            </AdminPanel>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <AdminPanel title={t('admin.report.visa.year')}><BreakdownList items={r.usage.visa.byYear} labelFor={(k) => t(`admin.report.visa.${k}`, k)} /></AdminPanel>
            <AdminPanel title={t('admin.report.visa.subclass')}><BreakdownList items={r.usage.visa.bySubclass} /></AdminPanel>
          </div>
        </>
      )}

      {r && tab === 'revenue' && (
        <>
          <KpiGrid>
            <StatTile label={t('admin.report.kpi.paying')} hint={pct(r.revenue.payingPctOfUsers)}>{num(r.revenue.paying)}</StatTile>
            <StatTile label={t('admin.metrics.trialsStarted')}>{num(r.revenue.trialsStarted)}</StatTile>
            <StatTile label={t('admin.metrics.conversion')}>{pct(r.revenue.trialToPaid)}</StatTile>
            <StatTile label={t('admin.users.manualGrant')}>{num(r.revenue.manualGrants)}</StatTile>
            <StatTile label="MRR" hint={stripe?.livemode === false ? 'TEST' : undefined} size="sm">{stripe && !stripe.error ? money(stripe.mrr) : '—'}</StatTile>
            <StatTile label={t('admin.report.revenue.last30')} hint={stripe && !stripe.error ? `90d ${money(stripe.revenue90d)}` : undefined} size="sm">{stripe && !stripe.error ? money(stripe.revenue30d) : '—'}</StatTile>
          </KpiGrid>
          <div className="grid gap-4 md:grid-cols-2">
            <AdminPanel title={t('admin.report.revenue.status')} note={t('admin.metrics.note')}>
              <BreakdownList items={r.revenue.byStatus} labelFor={label.plain} />
            </AdminPanel>
            <AdminPanel title="Stripe" note={stripe ? (stripe.livemode ? t('admin.report.revenue.live') : t('admin.report.revenue.test')) : t('admin.report.revenue.unavailable')}>
              {stripe && !stripe.error && (
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  {[
                    ['active', stripe.subscriptions.active],
                    ['trialing', stripe.subscriptions.trialing],
                    ['pastDue', stripe.subscriptions.past_due],
                    ['cancelling', stripe.subscriptions.cancelAtPeriodEnd],
                    ['failedCharges', stripe.failedCharges30d],
                  ].map(([k, v]) => (
                    <React.Fragment key={k}>
                      <dt className="text-slate-500 dark:text-slate-400">{t(`admin.report.revenue.${k}`)}</dt>
                      <dd className={`text-right font-semibold tabular-nums ${k === 'failedCharges' && v ? 'text-rose-600' : 'text-slate-900 dark:text-white'}`}>{num(v)}</dd>
                    </React.Fragment>
                  ))}
                </dl>
              )}
            </AdminPanel>
          </div>
        </>
      )}

      {r && tab === 'audit' && (
        <AdminPanel title={t('admin.report.audit.title')} note={t('admin.report.audit.note')}>
          <AdminAuditLog entries={auditLog} />
        </AdminPanel>
      )}

      {r && tab === 'comms' && (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <div className="space-y-4">
            <AdminPanel title={t('admin.broadcast.heading')} note={t('admin.broadcast.note')}>
              <BroadcastComposer />
            </AdminPanel>
            <AnnouncementComposer countryOptions={r.users.byCountry.map((c) => c.key)} />
            <AdminPanel title={t('admin.automations.title')} note={t('admin.automations.note')}>
              <AutomationSwitch automationKey="fileRetention" state={automations?.fileRetention} onChange={patchAutomation} />
            </AdminPanel>
            <AdminPanel title={t('admin.report.emails.title')}>
              <AnnouncementLog items={r.announcements} />
            </AdminPanel>
          </div>
          <AdminPanel
            title={t('admin.moderation.title')}
            note={t('admin.report.feedback.summary', { total: r.feedback.total, pending: r.feedback.pending, avg: r.feedback.averageRating ?? '—' })}
          >
            <FeedbackModeration items={feedbackItems} onChange={patchFeedback} />
          </AdminPanel>
        </div>
      )}
    </div>
  );
};

export default Admin;
