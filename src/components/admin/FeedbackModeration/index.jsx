// src/components/admin/FeedbackModeration/index.jsx
// Reviews (pending first), approve/reject in place through adminModerateFeedback.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, X, Star } from 'lucide-react';
import { moderateFeedback } from '../../../services/firebaseService';
import logger from '../../../utils/logger';

const STATUS_CLS = {
  approved: 'text-emerald-600 dark:text-emerald-400',
  pending: 'text-amber-600 dark:text-amber-400',
  rejected: 'text-slate-400',
};
const ORDER = { pending: 0, approved: 1, rejected: 2 };

/**
 * @param {object[]} items      [{ id, rating, status, comment, displayName, createdAt }]
 * @param {(id, patch) => void} onChange  Local update after a successful moderation.
 */
const FeedbackModeration = ({ items = [], onChange }) => {
  const { t, i18n } = useTranslation();
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const moderate = async (id, status) => {
    setBusyId(id);
    setError(null);
    try {
      await moderateFeedback(id, status);
      onChange(id, { status });
    } catch (err) {
      logger.error('[admin] moderation failed', err);
      setError(err?.code || err?.message || 'unknown');
    } finally {
      setBusyId(null);
    }
  };

  if (!items.length) return <p className="text-sm text-slate-400">{t('admin.moderation.empty')}</p>;

  const sorted = [...items].sort((a, b) => (ORDER[a.status] - ORDER[b.status]) || ((b.createdAt || 0) - (a.createdAt || 0)));
  const btn = 'inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700';

  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-700">
      {error && <li className="pb-2 font-mono text-xs text-rose-600">{error}</li>}
      {sorted.map((r) => (
        <li key={r.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span className="font-semibold text-slate-900 dark:text-white">{r.displayName || t('admin.moderation.anonymous')}</span>
              <span className="flex items-center text-amber-400" aria-label={`${r.rating}/5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={11} className={i < r.rating ? 'fill-current' : 'opacity-25'} />
                ))}
              </span>
              <span className={`font-semibold ${STATUS_CLS[r.status] || STATUS_CLS.pending}`}>{t(`admin.moderation.${r.status}`)}</span>
              {r.createdAt && <span className="text-slate-400">{new Date(r.createdAt).toLocaleDateString(i18n.language)}</span>}
            </div>
            <p className="mt-1 break-words text-sm text-slate-600 dark:text-slate-300">
              {r.comment || <span className="italic text-slate-400">{t('admin.moderation.noComment')}</span>}
            </p>
          </div>
          <div className="flex shrink-0 gap-1.5">
            <button type="button" onClick={() => moderate(r.id, 'approved')} disabled={busyId === r.id || r.status === 'approved'} className={btn}>
              <Check size={13} /> {t('admin.moderation.approve')}
            </button>
            <button type="button" onClick={() => moderate(r.id, 'rejected')} disabled={busyId === r.id || r.status === 'rejected'} className={btn}>
              <X size={13} /> {t('admin.moderation.reject')}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default FeedbackModeration;
