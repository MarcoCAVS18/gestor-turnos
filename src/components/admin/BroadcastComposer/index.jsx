// src/components/admin/BroadcastComposer/index.jsx
// Admin → Comms: a notice for every user's bell, starting from a thank-you
// text. No push and no email. Sending asks for confirmation; the ones still
// showing are listed below and can be withdrawn.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { sendBroadcast, withdrawBroadcast } from '../../../services/broadcastService';
import { useBroadcasts } from '../../../hooks/useBroadcasts';
import { BROADCAST_LIMITS, BROADCAST_LINKS, BROADCAST_TEMPLATE } from '../../../data/broadcastTemplate';
import { localizeText } from '../../../utils/localizeText';
import logger from '../../../utils/logger';
import LanguageTabs from '../LanguageTabs';

const field =
  'mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500/40 dark:border-slate-700 dark:bg-slate-800 dark:text-white';
const label = 'block text-xs font-medium text-slate-500 dark:text-slate-400';
const button = 'rounded-lg px-3 py-2 text-xs font-semibold transition-colors disabled:opacity-40';
const primary = `${button} bg-pink-600 text-white hover:bg-pink-700`;

const BroadcastComposer = () => {
  const { t, i18n } = useTranslation();
  const live = useBroadcasts() || [];
  const [content, setContent] = useState(BROADCAST_TEMPLATE);
  const [link, setLink] = useState('feedback');
  const [lang, setLang] = useState('es');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // { ok, text }

  const setField = (key, value) => {
    setContent((prev) => ({ ...prev, [lang]: { ...prev[lang], [key]: value } }));
    setConfirming(false);
  };

  const run = async (action, done) => {
    setBusy(true);
    setResult(null);
    try {
      await action();
      setResult({ ok: true, text: done });
    } catch (err) {
      logger.error('[admin] broadcast failed', err);
      setResult({ ok: false, text: t('admin.broadcast.error', { message: err?.message || 'unknown' }) });
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  const isEmpty = (code) => !content[code].title.trim() && !content[code].text.trim();
  const isReady = Object.keys(content).every((code) =>
    (code !== 'en' && isEmpty(code)) || (content[code].title.trim() && content[code].text.trim()));

  return (
    <div className="space-y-3">
      <LanguageTabs value={lang} onChange={setLang} isEmpty={isEmpty} />

      <label className={label}>
        {t('admin.broadcast.title')}
        <input className={field} maxLength={BROADCAST_LIMITS.title} value={content[lang].title} onChange={(e) => setField('title', e.target.value)} />
      </label>
      <label className={label}>
        {t('admin.broadcast.text')}
        <textarea rows={3} className={`${field} resize-y`} maxLength={BROADCAST_LIMITS.text} value={content[lang].text} onChange={(e) => setField('text', e.target.value)} />
      </label>
      <label className={label}>
        {t('admin.broadcast.opens')}
        <select className={field} value={link} onChange={(e) => { setLink(e.target.value); setConfirming(false); }}>
          {Object.keys(BROADCAST_LINKS).map((key) => <option key={key} value={key}>{t(`admin.broadcast.links.${key}`)}</option>)}
        </select>
      </label>

      <div className="flex flex-wrap items-center justify-end gap-2">
        {confirming ? (
          <>
            <p className="mr-auto text-sm text-slate-700 dark:text-slate-200">{t('admin.broadcast.confirm')}</p>
            <button type="button" disabled={busy} onClick={() => setConfirming(false)} className={`${button} bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200`}>
              {t('admin.announce.cancel')}
            </button>
            <button type="button" disabled={busy} onClick={() => run(() => sendBroadcast(content, BROADCAST_LINKS[link]), t('admin.broadcast.sent'))} className={primary}>
              {t(busy ? 'admin.announce.sending' : 'admin.broadcast.confirmSend')}
            </button>
          </>
        ) : (
          <button type="button" disabled={busy || !isReady} onClick={() => setConfirming(true)} className={primary}>
            {t('admin.broadcast.send')}
          </button>
        )}
      </div>

      {result && <p role="status" className={`text-sm ${result.ok ? 'text-green-700 dark:text-green-400' : 'text-rose-600'}`}>{result.text}</p>}

      {live.length > 0 && (
        <div className="border-t border-slate-100 pt-3 dark:border-slate-700">
          <p className={label}>{t('admin.broadcast.live')}</p>
          <ul className="mt-1 space-y-1">
            {live.map((item) => (
              <li key={item.id} className="flex items-baseline justify-between gap-3 text-sm text-slate-800 dark:text-slate-100">
                <span className="min-w-0 truncate">{localizeText(item.title, i18n.language)}</span>
                <span className="flex flex-shrink-0 items-baseline gap-3 text-xs text-slate-500 dark:text-slate-400">
                  {new Date(item.sentAt).toLocaleDateString(i18n.language, { day: 'numeric', month: 'short' })}
                  <button type="button" disabled={busy} onClick={() => run(() => withdrawBroadcast(item.id), t('admin.broadcast.withdrawn'))} className="font-semibold text-rose-600 hover:underline disabled:opacity-40">
                    {t('admin.broadcast.withdraw')}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default BroadcastComposer;
