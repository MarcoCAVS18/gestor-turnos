// src/components/admin/FeedbackModeration/index.jsx
// Reviews waiting for approval (pending first), approve/reject in place.

import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, X, Star } from 'lucide-react';
import { getAllFeedback, updateFeedbackStatus } from '../../../services/firebaseService';
import logger from '../../../utils/logger';

const STATUS_CLS = {
  approved: 'text-emerald-600 dark:text-emerald-400',
  pending: 'text-amber-600 dark:text-amber-400',
  rejected: 'text-slate-400',
};
const ORDER = { pending: 0, approved: 1, rejected: 2 };

const FeedbackModeration = () => {
  const { t, i18n } = useTranslation();
  const [items, setItems] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setItems(await getAllFeedback());
    } catch (err) {
      logger.error('[admin] feedback failed', err);
      setError(err?.code || err?.message || 'unknown');
      setItems([]);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const moderate = async (id, status) => {
    setBusyId(id);
    try {
      await updateFeedbackStatus(id, status);
      setItems((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    } catch (err) {
      setError(err?.code || err?.message || 'unknown');
    } finally {
      setBusyId(null);
    }
  };

  if (items === null) return <p className="text-sm text-slate-400">…</p>;
  if (!items.length) return <p className="text-sm text-slate-400">{error || t('admin.moderation.empty')}</p>;

  const sorted = [...items].sort((a, b) => (ORDER[a.status || 'pending'] - ORDER[b.status || 'pending']) || ((b.createdAt || 0) - (a.createdAt || 0)));

  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-700">
      {error && <li className="pb-2 font-mono text-xs text-rose-600">{error}</li>}
      {sorted.map((r) => {
        const status = r.status || 'pending';
        return (
          <li key={r.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {r.isAnonymous || !r.displayName ? t('admin.moderation.anonymous') : r.displayName}
                </span>
                <span className="flex items-center text-amber-400" aria-label={`${r.rating || 0}/5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={11} className={i < (r.rating || 0) ? 'fill-current' : 'opacity-25'} />
                  ))}
                </span>
                <span className={`font-semibold ${STATUS_CLS[status]}`}>{t(`admin.moderation.${status}`)}</span>
                {r.createdAt && <span className="text-slate-400">{new Date(r.createdAt).toLocaleDateString(i18n.language)}</span>}
              </div>
              <p className="mt-1 break-words text-sm text-slate-600 dark:text-slate-300">
                {r.comment || <span className="italic text-slate-400">{t('admin.moderation.noComment')}</span>}
              </p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <button
                type="button"
                onClick={() => moderate(r.id, 'approved')}
                disabled={busyId === r.id || status === 'approved'}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Check size={13} /> {t('admin.moderation.approve')}
              </button>
              <button
                type="button"
                onClick={() => moderate(r.id, 'rejected')}
                disabled={busyId === r.id || status === 'rejected'}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <X size={13} /> {t('admin.moderation.reject')}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export default FeedbackModeration;
