// src/components/admin/AnnouncementLog/index.jsx
// Announcement emails already sent (from the `announcements` log).

import { useTranslation } from 'react-i18next';

const AnnouncementLog = ({ items = [] }) => {
  const { t } = useTranslation();
  if (!items.length) return <p className="text-sm text-slate-400">{t('admin.report.emails.none')}</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[32rem] text-sm">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-wide text-slate-400">
            <th className="pb-2 font-medium">{t('admin.report.emails.date')}</th>
            <th className="pb-2 font-medium">{t('admin.report.emails.subject')}</th>
            <th className="pb-2 font-medium">{t('admin.announce.segment.title')}</th>
            <th className="pb-2 text-right font-medium">{t('admin.report.emails.sent')}</th>
            <th className="pb-2 text-right font-medium">{t('admin.report.emails.failed')}</th>
            <th className="pb-2 text-right font-medium">{t('admin.report.emails.optedOut')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 tabular-nums dark:divide-slate-700">
          {items.map((e, i) => (
            <tr key={`${e.date}-${i}`}>
              <td className="py-2 pr-3 text-slate-500">{e.date}</td>
              <td className="py-2 pr-3 text-slate-800 dark:text-slate-100">{e.subject}</td>
              <td className="py-2 pr-3 text-slate-500">
                {t(`admin.announce.segment.audiences.${e.audience || 'all'}`)}
                {e.filters?.length > 0 && <span className="ml-1 text-xs">({e.filters.join(', ')})</span>}
              </td>
              <td className="py-2 text-right text-slate-900 dark:text-white">{e.sent ?? '—'}<span className="text-xs text-slate-400">/{e.recipients ?? '—'}</span></td>
              <td className={`py-2 text-right ${e.failed ? 'font-semibold text-rose-600' : 'text-slate-500'}`}>{e.failed ?? '—'}</td>
              <td className="py-2 text-right text-slate-500">{e.optedOut ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AnnouncementLog;
