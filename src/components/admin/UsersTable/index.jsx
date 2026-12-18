// src/components/admin/UsersTable/index.jsx
// Every user with their activity, sortable and searchable. Premium can be
// granted/revoked by hand for users without a Stripe subscription.

import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, ArrowDown, ArrowUp, Star, ShieldCheck } from 'lucide-react';
import SegmentedControl from '../../ui/SegmentedControl';

const DAY = 86400000;

const FILTERS = {
  all: () => true,
  active: (u) => u.lastActiveAt && Date.now() - u.lastActiveAt <= 30 * DAY,
  logging: (u) => u.shifts30d > 0,
  premium: (u) => u.plan === 'premium',
  visa: (u) => u.visa,
  inactive: (u) => !u.shifts,
};

const COLUMNS = [
  { key: 'user', sort: (u) => (u.displayName || u.email || '').toLowerCase() },
  { key: 'country', sort: (u) => u.country || '' },
  { key: 'createdAt', sort: (u) => u.createdAt || 0, numeric: true },
  { key: 'lastActiveAt', sort: (u) => u.lastActiveAt || 0, numeric: true },
  { key: 'shifts', sort: (u) => u.shifts, numeric: true },
  { key: 'works', sort: (u) => u.works, numeric: true },
  { key: 'plan', sort: (u) => (u.hasStripeSubscription ? 2 : u.plan === 'premium' ? 1 : 0), numeric: true },
];

const UsersTable = ({ users = [], onTogglePremium, busyId }) => {
  const { t, i18n } = useTranslation();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState({ key: 'lastActiveAt', dir: 'desc' });

  const rtf = useMemo(() => new Intl.RelativeTimeFormat(i18n.language, { numeric: 'auto' }), [i18n.language]);
  const ago = (ms) => {
    if (!ms) return '—';
    const days = Math.round((ms - Date.now()) / DAY);
    if (Math.abs(days) < 1) return rtf.format(Math.round((ms - Date.now()) / 3600000), 'hour');
    if (Math.abs(days) < 60) return rtf.format(days, 'day');
    return rtf.format(Math.round(days / 30), 'month');
  };
  const date = (ms) => (ms ? new Date(ms).toLocaleDateString(i18n.language, { day: 'numeric', month: 'short', year: '2-digit' }) : '—');

  const rows = useMemo(() => {
    const words = q.trim().toLowerCase();
    const col = COLUMNS.find((c) => c.key === sort.key) || COLUMNS[0];
    return users
      .filter(FILTERS[filter])
      .filter((u) => !words || `${u.displayName || ''} ${u.email || ''} ${u.country || ''} ${u.id}`.toLowerCase().includes(words))
      .sort((a, b) => {
        const va = col.sort(a);
        const vb = col.sort(b);
        const cmp = col.numeric ? va - vb : String(va).localeCompare(String(vb));
        return sort.dir === 'asc' ? cmp : -cmp;
      });
  }, [users, q, filter, sort]);

  const toggleSort = (key) =>
    setSort((prev) => (prev.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: COLUMNS.find((c) => c.key === key)?.numeric ? 'desc' : 'asc' }));

  return (
    <div>
      <div className="mb-3 flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="relative lg:w-72">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('admin.report.users.search')}
            aria-label={t('admin.report.users.search')}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 focus:border-slate-400 focus:outline-none dark:border-slate-600 dark:bg-slate-700 dark:text-white"
          />
        </div>
        <div className="overflow-x-auto">
          <SegmentedControl
            size="sm"
            fit
            ariaLabel={t('admin.report.users.filter')}
            value={filter}
            onChange={setFilter}
            options={Object.keys(FILTERS).map((k) => ({ value: k, label: `${t(`admin.report.users.filters.${k}`)} ${users.filter(FILTERS[k]).length}` }))}
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
        <table className="w-full min-w-[52rem] text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900/40">
            <tr className="text-left text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {COLUMNS.map((c) => (
                <th key={c.key} className={`px-3 py-2 font-medium ${c.numeric && c.key !== 'plan' ? 'text-right' : ''}`}>
                  <button type="button" onClick={() => toggleSort(c.key)} className="inline-flex items-center gap-1 uppercase hover:text-slate-900 dark:hover:text-white">
                    {t(`admin.report.users.columns.${c.key}`)}
                    {sort.key === c.key && (sort.dir === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {rows.map((u) => (
              <tr key={u.id} className="align-top hover:bg-slate-50 dark:hover:bg-slate-700/40">
                <td className="max-w-[16rem] px-3 py-2">
                  <p className="flex items-center gap-1 truncate font-medium text-slate-900 dark:text-white">
                    {u.isAdmin && <ShieldCheck size={13} className="shrink-0 text-slate-400" aria-label="admin" />}
                    <span className="truncate">{u.displayName || u.email || u.id}</span>
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {u.email}
                    {u.providers.length > 0 && ` · ${u.providers.map((p) => p.replace('.com', '')).join(', ')}`}
                    {!u.emailVerified && u.providers.includes('password') && ` · ${t('admin.report.users.unverified')}`}
                  </p>
                </td>
                <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                  {u.country || '—'}
                  <span className="ml-1 text-xs uppercase text-slate-400">{u.language || ''}</span>
                </td>
                <td className="px-3 py-2 text-right tabular-nums text-slate-600 dark:text-slate-300">{date(u.createdAt)}</td>
                <td className="px-3 py-2 text-right tabular-nums text-slate-600 dark:text-slate-300">{ago(u.lastActiveAt)}</td>
                <td className="px-3 py-2 text-right tabular-nums">
                  <span className="font-semibold text-slate-900 dark:text-white">{u.shifts}</span>
                  {u.shifts30d > 0 && <span className="ml-1 text-xs text-slate-500">+{u.shifts30d}</span>}
                </td>
                <td className="px-3 py-2 text-right tabular-nums text-slate-600 dark:text-slate-300">
                  {u.works}
                  {u.visa && <span className="ml-1 text-[10px] font-semibold uppercase text-slate-400">{t('admin.report.users.visa')}</span>}
                </td>
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-semibold ${u.plan === 'premium' ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>
                      {u.hasStripeSubscription ? t('admin.users.stripeManaged') : u.plan === 'premium' ? t('admin.users.premium') : t('admin.users.free')}
                      {u.status && !['free', 'active'].includes(u.status) && <span className="ml-1 font-normal text-slate-500">({u.status})</span>}
                    </span>
                    {!u.hasStripeSubscription && (
                      <button
                        type="button"
                        onClick={() => onTogglePremium(u)}
                        disabled={busyId === u.id}
                        title={u.plan === 'premium' ? t('admin.users.revoke') : t('admin.users.grant')}
                        aria-label={u.plan === 'premium' ? t('admin.users.revoke') : t('admin.users.grant')}
                        className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40 dark:hover:bg-slate-700 dark:hover:text-white"
                      >
                        <Star size={14} className={u.plan === 'premium' ? 'fill-current' : ''} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={COLUMNS.length} className="px-3 py-8 text-center text-sm text-slate-400">{t('admin.users.empty')}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UsersTable;
