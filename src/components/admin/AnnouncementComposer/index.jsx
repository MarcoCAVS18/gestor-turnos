// src/components/admin/AnnouncementComposer/index.jsx
// /admin: write a product announcement in en/es/fr and email it to a segment
// of users (or everyone) through the adminSendAnnouncement Cloud Function
// (Resend). Flow:
//   1. write (or load a template) and pick the segment   2. send a test to yourself
//   3. "Send…" asks the server how many users the segment reaches   4. confirm
// Each user gets their own language (settings.language); English is required
// and empty es/fr fall back to it server-side.

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Send, FlaskConical, FileText } from 'lucide-react';
import logger from '../../../utils/logger';
import { sendAdminAnnouncement } from '../../../services/firebaseService';
import { ANNOUNCEMENT_TEMPLATES, EMPTY_ANNOUNCEMENT } from '../../../data/announcementTemplates';
import AnnouncementSegmentPicker from '../AnnouncementSegmentPicker';

const ALL_USERS = { audience: 'all', countries: [], languages: [] };

const LANGS = ['en', 'es', 'fr'];
const FIELDS = [
  { key: 'subject', max: 120 },
  { key: 'title', max: 120 },
  { key: 'body', max: 4000, multiline: true },
  { key: 'ctaLabel', max: 40 },
  { key: 'ctaUrl', max: 300, placeholder: 'https://orary.app/blog/…' },
];

const inputClass =
  'w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-pink-500/40';

const btn = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40';

const AnnouncementComposer = ({ countryOptions = [] }) => {
  const { t } = useTranslation();
  const [content, setContent] = useState(EMPTY_ANNOUNCEMENT);
  const [segment, setSegment] = useState(ALL_USERS);
  const [audienceCounts, setAudienceCounts] = useState(null); // sizes from the last count
  const [lang, setLang] = useState('en');
  const [busy, setBusy] = useState(null); // 'test' | 'count' | 'send'
  const [pendingCount, setPendingCount] = useState(null); // set = waiting for confirmation
  const [result, setResult] = useState(null); // { ok, text }

  const setField = (key, value) => {
    setContent((prev) => ({ ...prev, [lang]: { ...prev[lang], [key]: value } }));
    setPendingCount(null);
  };

  const changeSegment = (next) => {
    // Same country/language filters → the audience sizes from the last count still hold.
    const sameFilters = next.countries.join() === segment.countries.join() && next.languages.join() === segment.languages.join();
    if (!sameFilters) setAudienceCounts(null);
    setSegment(next);
    setPendingCount(null);
  };

  const loadTemplate = (id) => {
    const tpl = ANNOUNCEMENT_TEMPLATES.find((x) => x.id === id);
    if (tpl) setContent({ ...EMPTY_ANNOUNCEMENT, ...tpl.content });
    setPendingCount(null);
    setResult(null);
  };

  const run = async (mode) => {
    setBusy(mode);
    setResult(null);
    try {
      const data = await sendAdminAnnouncement(mode, content, segment);
      if (mode === 'test') {
        setResult({ ok: true, text: t('admin.announce.testSent', { count: data.sent, email: data.to }) });
      } else if (mode === 'count') {
        setPendingCount(data);
        setAudienceCounts(data.audiences || null);
      } else {
        setPendingCount(null);
        setResult({
          ok: !data.failed,
          text: t('admin.announce.sent', { sent: data.sent, total: data.recipients, failed: data.failed, optedOut: data.optedOut }),
        });
      }
    } catch (err) {
      logger.error('[admin] announcement failed', err);
      setPendingCount(null);
      setResult({ ok: false, text: err?.message || t('admin.error') });
    } finally {
      setBusy(null);
    }
  };

  const current = content[lang];
  const enReady = content.en.subject && content.en.title && content.en.body;

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
          <Mail size={18} className="text-pink-500" />
          {t('admin.announce.title')}
        </h2>
        <p className="text-xs text-gray-400 dark:text-gray-500">{t('admin.announce.note')}</p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
            {LANGS.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`px-3 py-1 rounded-md text-xs font-semibold uppercase transition-colors ${
                  lang === code
                    ? 'bg-white dark:bg-slate-700 text-pink-600 dark:text-pink-400 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {code}
                {code !== 'en' && !content[code].subject ? <span className="ml-1 opacity-50">↺</span> : null}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <FileText size={14} />
            <select
              value=""
              onChange={(e) => loadTemplate(e.target.value)}
              className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-gray-700 dark:text-gray-200"
            >
              <option value="">{t('admin.announce.loadTemplate')}</option>
              {ANNOUNCEMENT_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>{tpl.label}</option>
              ))}
            </select>
          </label>
        </div>

        {lang !== 'en' && (
          <p className="text-xs text-gray-400 dark:text-gray-500">{t('admin.announce.fallback')}</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {FIELDS.map(({ key, max, multiline, placeholder }) => (
            <label key={key} className={`block ${multiline || key === 'subject' || key === 'title' ? 'sm:col-span-2' : ''}`}>
              <span className="flex justify-between text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                {t(`admin.announce.fields.${key}`)}
                <span className="tabular-nums opacity-60">{current[key].length}/{max}</span>
              </span>
              {multiline ? (
                <textarea
                  rows={8}
                  maxLength={max}
                  value={current[key]}
                  onChange={(e) => setField(key, e.target.value)}
                  className={`${inputClass} resize-y`}
                />
              ) : (
                <input
                  type={key === 'ctaUrl' ? 'url' : 'text'}
                  maxLength={max}
                  value={current[key]}
                  placeholder={placeholder}
                  onChange={(e) => setField(key, e.target.value)}
                  className={inputClass}
                />
              )}
            </label>
          ))}
        </div>
        <p className="text-[11px] text-gray-400 dark:text-gray-500">{t('admin.announce.formatHint')}</p>

        <AnnouncementSegmentPicker value={segment} onChange={changeSegment} countryOptions={countryOptions} counts={audienceCounts} />

        {result && (
          <div
            className={`p-3 rounded-xl text-sm ${
              result.ok
                ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                : 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300'
            }`}
          >
            {result.text}
          </div>
        )}

        {pendingCount ? (
          <div className="p-3 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 flex flex-col sm:flex-row sm:items-center gap-3">
            <p className="flex-1 text-sm text-amber-800 dark:text-amber-200">
              {t('admin.announce.confirm', { count: pendingCount.recipients, optedOut: pendingCount.optedOut })}
              <span className="block mt-1 text-xs font-semibold">
                {t('admin.announce.segment.summary', {
                  audience: t(`admin.announce.segment.audiences.${segment.audience}`),
                  filters: [...segment.countries, ...segment.languages].join(', ') || t('admin.announce.segment.noFilters'),
                })}
              </span>
              {pendingCount.byLanguage && (
                <span className="block mt-1 text-xs opacity-80">
                  {t('admin.announce.byLanguage', pendingCount.byLanguage)}
                </span>
              )}
            </p>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPendingCount(null)}
                disabled={!!busy}
                className={`${btn} bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300`}
              >
                {t('admin.announce.cancel')}
              </button>
              <button
                type="button"
                onClick={() => run('send')}
                disabled={!!busy || !pendingCount.recipients}
                className={`${btn} bg-pink-600 text-white hover:bg-pink-700`}
              >
                <Send size={13} />
                {busy === 'send' ? t('admin.announce.sending') : t('admin.announce.confirmSend', { count: pendingCount.recipients })}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => run('test')}
              disabled={!enReady || !!busy}
              className={`${btn} bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600`}
            >
              <FlaskConical size={13} />
              {busy === 'test' ? t('admin.announce.sending') : t('admin.announce.sendTest')}
            </button>
            <button
              type="button"
              onClick={() => run('count')}
              disabled={!enReady || !!busy}
              className={`${btn} bg-pink-600 text-white hover:bg-pink-700`}
            >
              <Send size={13} />
              {segment.audience === 'all' && !segment.countries.length && !segment.languages.length
                ? t('admin.announce.sendAll')
                : t('admin.announce.sendSegment')}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default AnnouncementComposer;
