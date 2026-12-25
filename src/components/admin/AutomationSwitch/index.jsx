// src/components/admin/AutomationSwitch/index.jsx
// Admin → Comms: an automatic email the admin turns on or off by clicking its
// name (adminSetAutomation). Shows what it last did and the notices running.
// Today: fileRetention (functions/fileRetention.js), deleting the cloud copies
// of payslip files after 6 months away or 90 days without Premium.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import { setAdminAutomation } from '../../../services/firebaseService';
import logger from '../../../utils/logger';

const AutomationSwitch = ({ automationKey, state, onChange }) => {
  const { t, i18n } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const k = (key, opts) => t(`admin.automations.${automationKey}.${key}`, opts);
  const on = state?.enabled === true;
  const run = state?.lastRun;
  const date = (ms) => new Date(ms).toLocaleString(i18n.language, { dateStyle: 'medium', timeStyle: 'short' });

  const toggle = async () => {
    setBusy(true);
    setError(null);
    try {
      onChange(automationKey, await setAdminAutomation(automationKey, !on));
    } catch (err) {
      logger.error('[admin] automation switch failed', err);
      setError(err?.message || 'unknown');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={toggle}
        disabled={busy || !state}
        aria-pressed={on}
        className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors disabled:opacity-60 ${
          on
            ? 'border-pink-300 bg-pink-50 dark:border-pink-500/40 dark:bg-pink-500/10'
            : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800'
        }`}
      >
        <Trash2 size={18} className={on ? 'text-pink-600 dark:text-pink-400' : 'text-slate-400'} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-slate-900 dark:text-white">{k('name')}</span>
          <span className="block text-xs text-slate-500 dark:text-slate-400">{k('description')}</span>
        </span>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
            on ? 'bg-pink-600 text-white' : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300'
          }`}
        >
          {busy ? '…' : t(on ? 'admin.automations.on' : 'admin.automations.off')}
        </span>
      </button>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {on ? t('admin.automations.offHint') : t('admin.automations.onHint')}
      </p>
      {state && (
        <ul className="space-y-0.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
          <li>{t('admin.automations.pending', { count: state.pending || 0 })}</li>
          <li>
            {run
              ? t('admin.automations.lastRun', { date: date(run.at), warned: run.warned || 0, reminded: run.reminded || 0, deleted: run.deleted || 0 })
              : t('admin.automations.neverRun')}
            {run?.failed > 0 && <span className="ml-1 font-semibold text-rose-600">{t('admin.automations.failed', { count: run.failed })}</span>}
          </li>
          {state.updatedAt && <li>{t('admin.automations.changed', { date: date(state.updatedAt), by: state.updatedBy || '—' })}</li>}
        </ul>
      )}
      {state?.cancelled > 0 && <p className="text-xs text-slate-600 dark:text-slate-300">{t('admin.automations.cancelled', { count: state.cancelled })}</p>}
      {error && <p className="text-xs text-rose-600" role="alert">{t('admin.automations.error', { message: error })}</p>}
    </div>
  );
};

export default AutomationSwitch;
