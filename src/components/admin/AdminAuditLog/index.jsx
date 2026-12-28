// src/components/admin/AdminAuditLog/index.jsx
// What admins did and when (admin_audit, newest first): Premium grants,
// moderation, emails and report views.

import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import SegmentedControl from '../../ui/SegmentedControl';

const GROUPS = {
  all: () => true,
  changes: (e) => e.action !== 'report.view',
  views: (e) => e.action === 'report.view',
};

const detailText = (e) => {
  const d = e.details || {};
  if (e.action.startsWith('premium.')) return d.email || '';
  if (e.action.startsWith('announcement.')) return [d.subject, d.sent !== undefined ? `${d.sent}/${d.recipients}` : null].filter(Boolean).join(' · ');
  if (e.action.startsWith('broadcast.')) return d.title || '';
  if (e.action.startsWith('feedback.')) return [d.previous && `← ${d.previous}`, d.rating && `${d.rating}★`].filter(Boolean).join(' · ');
  if (e.action === 'report.view') return d.durationMs ? `${d.durationMs} ms` : '';
  return '';
};

const AdminAuditLog = ({ entries = [] }) => {
  const { t, i18n } = useTranslation();
  const [group, setGroup] = useState('changes');
  const rows = useMemo(() => entries.filter(GROUPS[group]), [entries, group]);

  return (
    <div>
      <SegmentedControl
        size="sm"
        fit
        className="mb-3"
        ariaLabel={t('admin.report.audit.title')}
        value={group}
        onChange={setGroup}
        options={Object.keys(GROUPS).map((k) => ({ value: k, label: `${t(`admin.report.audit.groups.${k}`)} ${entries.filter(GROUPS[k]).length}` }))}
      />
      {!rows.length ? (
        <p className="text-sm text-slate-400">{t('admin.report.audit.empty')}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wide text-slate-400">
                <th className="pb-2 font-medium">{t('admin.report.audit.when')}</th>
                <th className="pb-2 font-medium">{t('admin.report.audit.admin')}</th>
                <th className="pb-2 font-medium">{t('admin.report.audit.action')}</th>
                <th className="pb-2 font-medium">{t('admin.report.audit.target')}</th>
                <th className="pb-2 font-medium">{t('admin.report.audit.details')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {rows.map((e) => (
                <tr key={e.id} className="align-top">
                  <td className="whitespace-nowrap py-2 pr-3 tabular-nums text-slate-500">
                    {e.at ? new Date(e.at).toLocaleString(i18n.language, { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                  </td>
                  <td className="max-w-[12rem] truncate py-2 pr-3 text-slate-600 dark:text-slate-300">{e.adminEmail || '—'}</td>
                  <td className="whitespace-nowrap py-2 pr-3 font-medium text-slate-900 dark:text-white">{t(`admin.report.audit.actions.${e.action}`, e.action)}</td>
                  <td className="max-w-[10rem] truncate py-2 pr-3 font-mono text-xs text-slate-500" title={e.target || ''}>{e.target || ''}</td>
                  <td className="py-2 text-slate-600 dark:text-slate-300">{detailText(e)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminAuditLog;
