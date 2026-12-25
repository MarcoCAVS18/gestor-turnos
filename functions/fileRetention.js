// functions/fileRetention.js
//
// How long the cloud copies of payslip files (payslip-files/{uid}/) are kept.
// Pure helpers only, so they can be unit-tested without Firebase; the daily
// job in index.js (scheduledPayslipFileRetention) gathers the facts and acts.
//
// Rules (decided by Marco, 2026-12-25):
//   - 6 months without opening Orary, or 90 days after Premium ended
//     → an email: the files go in 30 days.
//   - 7 days before → a reminder.
//   - Then only the cloud files are deleted. What Orary read from each
//     payslip (period, hours, gross, tax, super) and the copy on the person's
//     own device stay.
//   - Opening the app (inactivity) or renewing Premium (lapsed) before the
//     date cancels it. Nothing is ever deleted without the first email sent.
//
// State lives in users/{uid}.fileRetention (server-only, see firestore.rules):
//   { reason: 'inactive'|'premium', warnedAt, remindedAt, deleteAt } (ms)

const DAY = 24 * 60 * 60 * 1000;

const RETENTION = {
  inactiveDays: 182, // about 6 months
  premiumLapsedDays: 90,
  noticeDays: 30,
  reminderDaysBefore: 7,
};

const ms = (v) => {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v.toMillis === 'function') return v.toMillis();
  if (v instanceof Date) return v.getTime();
  const parsed = Date.parse(v);
  return Number.isNaN(parsed) ? null : parsed;
};

/**
 * Same test as storage.rules / the client's isSubscriptionValid: isPremium,
 * status active / trialing / cancelling, trialEnd or expiryDate not past.
 */
const isPremiumValid = (sub, now) => {
  if (!sub || sub.isPremium !== true) return false;
  if (!['active', 'trialing', 'cancelling'].includes(sub.status)) return false;
  const end = ms(sub.status === 'trialing' ? sub.trialEnd : sub.expiryDate);
  return end === null || end > now;
};

/**
 * When Premium ended, in ms, or null while it is still valid. Without a known
 * end date, the first day the job saw it lapsed (`lapsedSince`, kept in the
 * state) counts.
 */
const premiumEndedAt = (sub, now, lapsedSince = null) => {
  if (isPremiumValid(sub, now)) return null;
  const end = ms(sub?.status === 'trialing' ? sub?.trialEnd : sub?.expiryDate);
  if (end !== null && end <= now) return end;
  return lapsedSince ?? now;
};

/**
 * What to do today for one user who has files in the cloud.
 * @param {{ lastActiveAt: number|null, premiumEndedAt: number|null,
 *           state: object|null, now: number }} f
 * @returns {{ action: 'none'|'cancel'|'warn'|'remind'|'delete', reason?: string, deleteAt?: number }}
 */
function decide({ lastActiveAt, premiumEndedAt: endedAt, state, now }) {
  const s = state || {};
  const inactiveDue = lastActiveAt !== null && now - lastActiveAt >= RETENTION.inactiveDays * DAY;
  const premiumDue = endedAt !== null && now - endedAt >= RETENTION.premiumLapsedDays * DAY;

  if (!inactiveDue && !premiumDue) {
    // They came back, or renewed: drop a notice in progress
    return s.deleteAt ? { action: 'cancel' } : { action: 'none' };
  }

  // Lapsed Premium wins: opening the app wouldn't keep the files then
  const reason = premiumDue ? 'premium' : 'inactive';
  const deleteAt = ms(s.deleteAt);
  // No notice yet, or one for another reason: (re)start the 30 days
  if (!deleteAt || !ms(s.warnedAt) || s.reason !== reason) {
    return { action: 'warn', reason, deleteAt: now + RETENTION.noticeDays * DAY };
  }
  if (now >= deleteAt) return { action: 'delete', reason };
  if (!ms(s.remindedAt) && now >= deleteAt - RETENTION.reminderDaysBefore * DAY) {
    return { action: 'remind', reason, deleteAt };
  }
  return { action: 'none' };
}

// ── Email ────────────────────────────────────────────────────────────────────

const LANGS = ['en', 'es', 'fr'];
const APP_URL = 'https://orary.app';
const VIEW_URL = `${APP_URL}/statistics/payslips/calculations`;

const pickLang = (language) => {
  const code = String(language || '').slice(0, 2).toLowerCase();
  return LANGS.includes(code) ? code : 'en';
};

const escapeHtml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const DATE_LOCALE = { en: 'en-AU', es: 'es', fr: 'fr' };
const formatDate = (when, lang) =>
  new Date(when).toLocaleDateString(DATE_LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// {count} files, {date} deletion date. Each paragraph is one string.
const COPY = {
  en: {
    greeting: (name) => (name ? `Hi ${name},` : 'Hi,'),
    subject: { warn: 'Your payslip files in Orary will be deleted on {date}', remind: 'Reminder: your payslip files go on {date}' },
    title: {
      inactive: "We noticed you haven't used Orary for a while",
      premium: 'Your Premium ended a while ago',
    },
    why: {
      inactive: "You haven't opened Orary for more than 6 months. We don't keep files longer than needed, so the copies of your payslips saved in your account ({count}) will be deleted on **{date}**.",
      premium: 'Your Premium subscription ended more than 90 days ago. The copies of your payslips saved in your account ({count}) are a Premium feature, so they will be deleted on **{date}**.',
    },
    keep: {
      inactive: 'Want to keep them? Just open Orary before that date and nothing will be deleted. You can also download each one from Calculations.',
      premium: 'Want to keep them? Download each one from Calculations before that date, or renew Premium and they stay in your account.',
    },
    stays: 'Only the files go. The figures Orary read from each payslip (period, hours, gross, tax and super) stay, and so does the copy on any device where you uploaded them.',
    cta: 'Open my payslips',
    footer: 'You are getting this email because you saved payslips in your Orary account. It is about your data, so it is sent even if you turned off product news.',
  },
  es: {
    greeting: (name) => (name ? `Hola ${name},` : 'Hola,'),
    subject: { warn: 'Tus recibos en Orary se borran el {date}', remind: 'Recordatorio: tus recibos se borran el {date}' },
    title: {
      inactive: 'Notamos que hace un tiempo no usás Orary',
      premium: 'Tu Premium terminó hace un tiempo',
    },
    why: {
      inactive: 'Hace más de 6 meses que no abrís Orary. No guardamos archivos más tiempo del necesario, así que las copias de tus recibos guardadas en tu cuenta ({count}) se van a borrar el **{date}**.',
      premium: 'Tu suscripción Premium terminó hace más de 90 días. Las copias de tus recibos guardadas en tu cuenta ({count}) son parte de Premium, así que se van a borrar el **{date}**.',
    },
    keep: {
      inactive: '¿Las querés conservar? Solo tenés que abrir Orary antes de esa fecha y no se borra nada. También podés descargar cada una desde Cálculos.',
      premium: '¿Las querés conservar? Descargá cada una desde Cálculos antes de esa fecha, o renová Premium y quedan en tu cuenta.',
    },
    stays: 'Solo se borran los archivos. Los números que Orary leyó de cada recibo (período, horas, bruto, impuesto y super) quedan, y también la copia en el dispositivo donde los subiste.',
    cta: 'Ver mis recibos',
    footer: 'Recibís este email porque guardaste recibos en tu cuenta de Orary. Es sobre tus datos, por eso llega aunque hayas desactivado las novedades.',
  },
  fr: {
    greeting: (name) => (name ? `Bonjour ${name},` : 'Bonjour,'),
    subject: { warn: 'Tes bulletins dans Orary seront supprimés le {date}', remind: 'Rappel : tes bulletins seront supprimés le {date}' },
    title: {
      inactive: "On a remarqué que tu n'utilises plus Orary depuis un moment",
      premium: 'Ton Premium a pris fin il y a un moment',
    },
    why: {
      inactive: "Tu n'as pas ouvert Orary depuis plus de 6 mois. On ne garde pas les fichiers plus longtemps que nécessaire : les copies de tes bulletins enregistrées dans ton compte ({count}) seront supprimées le **{date}**.",
      premium: 'Ton abonnement Premium a pris fin il y a plus de 90 jours. Les copies de tes bulletins enregistrées dans ton compte ({count}) font partie de Premium : elles seront supprimées le **{date}**.',
    },
    keep: {
      inactive: "Tu veux les garder ? Ouvre simplement Orary avant cette date et rien ne sera supprimé. Tu peux aussi télécharger chacune depuis Calculs.",
      premium: 'Tu veux les garder ? Télécharge chacune depuis Calculs avant cette date, ou renouvelle Premium et elles restent dans ton compte.',
    },
    stays: "Seuls les fichiers sont supprimés. Les chiffres qu'Orary a lus sur chaque bulletin (période, heures, brut, impôt et super) restent, ainsi que la copie sur l'appareil où tu les as importés.",
    cta: 'Voir mes bulletins',
    footer: "Tu reçois cet e-mail parce que tu as enregistré des bulletins dans ton compte Orary. Il concerne tes données : il est envoyé même si tu as désactivé les actualités.",
  },
};

const para = (text) =>
  `<p style="margin:0 0 16px;font-size:15px;color:#475569;line-height:1.65;">${escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#1e293b;">$1</strong>')}</p>`;

const ctaBlock = (label) =>
  `<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:12px 0 8px;">
        <a href="${VIEW_URL}" target="_blank" rel="noopener"
          style="display:inline-block;background:linear-gradient(135deg,#EC4899,#db2777);color:#fff;text-decoration:none;font-size:15px;font-weight:600;padding:14px 32px;border-radius:8px;border:1px solid #db2777;">
          ${escapeHtml(label)}
        </a>
      </td></tr></table>`;

/**
 * One person's warning or reminder.
 * @param {{ template: string, fill: Function, kind: 'warn'|'remind', reason: 'inactive'|'premium',
 *           deleteAt: number, fileCount: number, language?: string, displayName?: string }} p
 * @returns {{ subject: string, html: string, lang: string }}
 */
function buildRetentionEmail({ template, fill, kind, reason, deleteAt, fileCount, language, displayName }) {
  const lang = pickLang(language);
  const c = COPY[lang];
  const vars = (text) => text.replace('{date}', formatDate(deleteAt, lang)).replace('{count}', String(fileCount));
  const subject = vars(c.subject[kind]);
  const firstName = String(displayName || '').trim().split(/\s+/)[0] || '';
  const html = fill(template, {
    LANG: lang,
    SUBJECT: escapeHtml(subject),
    GREETING: escapeHtml(c.greeting(firstName)),
    TITLE: escapeHtml(c.title[reason]),
    BODY: [vars(c.why[reason]), c.keep[reason], c.stays].map(para).join('\n'),
    CTA: ctaBlock(c.cta),
    WHY: escapeHtml(c.footer),
  });
  return { subject, html, lang };
}

module.exports = { RETENTION, DAY, isPremiumValid, premiumEndedAt, decide, buildRetentionEmail, pickLang };
