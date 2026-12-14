// functions/announcements.js
//
// Product announcements sent from /admin (adminSendAnnouncement) and the
// one-click unsubscribe (unsubscribeAnnouncements). Pure helpers only, so they
// can be unit-tested without Firebase:
//   - content validation (per language: subject, title, body, CTA)
//   - HMAC-signed unsubscribe links (no login needed to opt out)
//   - email rendering with the Orary template
//
// The opt-out lives in users/{uid}.settings.emailAnnouncements (false = out),
// the same field the in-app switch in Settings → Notifications writes.

const crypto = require('crypto');
const { footerHtml } = require('./brand');

const LANGS = ['en', 'es', 'fr'];
const APP_URL = 'https://orary.app';
const UNSUBSCRIBE_URL = `${APP_URL}/unsubscribe`;

const LIMITS = { subject: 120, title: 120, body: 4000, ctaLabel: 40, ctaUrl: 300 };

// Fixed strings around the admin-written content.
const COPY = {
  en: {
    greeting: (name) => (name ? `Hi ${name},` : 'Hi,'),
    why: 'You are getting this email because you have an Orary account.',
    unsubscribe: 'Unsubscribe from these updates',
    confirmTitle: 'Unsubscribe from Orary news?',
    confirmText: "You'll stop getting product news and important changes by email. Account emails (password, security, billing) will still arrive.",
    confirmButton: 'Unsubscribe',
    pageTitle: 'You have been unsubscribed',
    pageText: "You won't get product news from Orary anymore. Account emails (password, security, billing) still arrive. You can turn news back on in Settings → Notifications.",
    pageError: 'This link is not valid. You can turn product news off in Settings → Notifications.',
    back: 'Go to Orary',
  },
  es: {
    greeting: (name) => (name ? `Hola ${name},` : 'Hola,'),
    why: 'Recibís este email porque tenés una cuenta en Orary.',
    unsubscribe: 'Darme de baja de estos avisos',
    confirmTitle: '¿Darte de baja de las novedades de Orary?',
    confirmText: 'Vas a dejar de recibir novedades y cambios importantes por email. Los emails de tu cuenta (contraseña, seguridad, pagos) siguen llegando.',
    confirmButton: 'Darme de baja',
    pageTitle: 'Te diste de baja',
    pageText: 'Ya no vas a recibir novedades de Orary. Los emails de tu cuenta (contraseña, seguridad, pagos) siguen llegando. Podés volver a activarlas en Ajustes → Notificaciones.',
    pageError: 'Este enlace no es válido. Podés desactivar las novedades en Ajustes → Notificaciones.',
    back: 'Ir a Orary',
  },
  fr: {
    greeting: (name) => (name ? `Bonjour ${name},` : 'Bonjour,'),
    why: 'Vous recevez cet e-mail parce que vous avez un compte Orary.',
    unsubscribe: 'Me désabonner de ces annonces',
    confirmTitle: "Se désabonner des actualités d'Orary ?",
    confirmText: "Vous ne recevrez plus les actualités ni les changements importants par e-mail. Les e-mails liés à votre compte (mot de passe, sécurité, paiement) continuent d'arriver.",
    confirmButton: 'Me désabonner',
    pageTitle: 'Vous êtes désabonné',
    pageText: "Vous ne recevrez plus les actualités d'Orary. Les e-mails liés à votre compte (mot de passe, sécurité, paiement) continuent d'arriver. Vous pouvez les réactiver dans Paramètres → Notifications.",
    pageError: "Ce lien n'est pas valide. Vous pouvez désactiver les actualités dans Paramètres → Notifications.",
    back: 'Aller sur Orary',
  },
};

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

// Body: plain text. Blank lines split paragraphs, single newlines become <br>,
// **text** becomes bold. Everything else is escaped.
const renderBody = (text) =>
  String(text || '')
    .trim()
    .split(/\n\s*\n/)
    .map((para) => escapeHtml(para.trim())
      .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#1e293b;">$1</strong>')
      .replace(/\n/g, '<br>'))
    .map((html) => `<p style="margin:0 0 16px;font-size:15px;color:#475569;line-height:1.65;">${html}</p>`)
    .join('\n');

// CTA links may only point at orary.app, so a stolen admin session can't turn
// the list into a phishing channel.
const isAllowedUrl = (url) => {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && (u.hostname === 'orary.app' || u.hostname === 'www.orary.app');
  } catch {
    return false;
  }
};

/**
 * Validate the composer payload. English is required (fallback for everyone);
 * es/fr are optional and fall back to English when empty.
 * @returns {{ ok: true, content: object } | { ok: false, error: string }}
 */
const validateContent = (raw) => {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'content is required.' };
  const content = {};
  for (const lang of LANGS) {
    const src = raw[lang] || {};
    const entry = {};
    for (const [key, max] of Object.entries(LIMITS)) {
      const value = typeof src[key] === 'string' ? src[key].trim() : '';
      if (value.length > max) return { ok: false, error: `${lang}.${key} is too long (max ${max}).` };
      entry[key] = value;
    }
    const filled = entry.subject || entry.title || entry.body;
    if (!filled) {
      if (lang === 'en') return { ok: false, error: 'English content is required.' };
      continue; // falls back to English
    }
    if (!entry.subject || !entry.title || !entry.body) {
      return { ok: false, error: `${lang}: subject, title and body are all required.` };
    }
    if (Boolean(entry.ctaLabel) !== Boolean(entry.ctaUrl)) {
      return { ok: false, error: `${lang}: the button needs both a label and a link.` };
    }
    if (entry.ctaUrl && !isAllowedUrl(entry.ctaUrl)) {
      return { ok: false, error: `${lang}: the button link must be an https://orary.app address.` };
    }
    content[lang] = entry;
  }
  return { ok: true, content };
};

// ── Unsubscribe signature ────────────────────────────────────────────────────

const signUid = (uid, secret) =>
  crypto.createHmac('sha256', secret).update(`announcements:${uid}`).digest('base64url');

const verifyUid = (uid, sig, secret) => {
  if (!uid || !sig || !secret) return false;
  const expected = Buffer.from(signUid(uid, secret));
  const given = Buffer.from(String(sig));
  return expected.length === given.length && crypto.timingSafeEqual(expected, given);
};

const unsubscribeUrl = (uid, secret, lang) =>
  `${UNSUBSCRIBE_URL}?u=${encodeURIComponent(uid)}&s=${signUid(uid, secret)}&l=${lang}`;

// ── Rendering ────────────────────────────────────────────────────────────────

const ctaBlock = (label, url) =>
  !label || !url
    ? ''
    : `<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:12px 0 8px;">
        <a href="${escapeHtml(url)}" target="_blank" rel="noopener"
          style="display:inline-block;background:linear-gradient(135deg,#EC4899,#db2777);color:#fff;text-decoration:none;font-size:15px;font-weight:600;padding:14px 32px;border-radius:8px;border:1px solid #db2777;">
          ${escapeHtml(label)}
        </a>
      </td></tr></table>`;

/**
 * Build one recipient's email.
 * @param {{ template: string, fill: Function, content: object, language: string,
 *           displayName?: string, unsubscribe: string }} p
 * @returns {{ subject: string, html: string, lang: string }}
 */
const buildAnnouncement = ({ template, fill, content, language, displayName, unsubscribe }) => {
  const wanted = pickLang(language);
  const lang = content[wanted] ? wanted : 'en';
  const c = content[lang];
  const copy = COPY[lang];
  const firstName = String(displayName || '').trim().split(/\s+/)[0] || '';
  const html = fill(template, {
    LANG: lang,
    SUBJECT: escapeHtml(c.subject),
    GREETING: escapeHtml(copy.greeting(firstName)),
    TITLE: escapeHtml(c.title),
    BODY: renderBody(c.body),
    CTA: ctaBlock(c.ctaLabel, c.ctaUrl),
    WHY: escapeHtml(copy.why),
    UNSUBSCRIBE_URL: escapeHtml(unsubscribe),
    UNSUBSCRIBE_LABEL: escapeHtml(copy.unsubscribe),
  });
  return { subject: c.subject, html, lang };
};

// Small branded page returned by the unsubscribe endpoint.
// state: 'confirm' (GET: asks first, so link scanners can't unsubscribe people),
//        'done' (after the POST) or 'error' (bad or missing signature).
const BTN = 'display:inline-block;background:linear-gradient(135deg,#EC4899,#db2777);color:#fff;text-decoration:none;font-size:15px;font-weight:600;padding:12px 28px;border-radius:8px;border:0;cursor:pointer;font-family:inherit;';

const unsubscribePage = (language, state) => {
  const lang = pickLang(language);
  const copy = COPY[lang];
  const parts = {
    confirm: {
      title: copy.confirmTitle,
      text: copy.confirmText,
      action: `<form method="POST" style="margin:0;"><button type="submit" style="${BTN}">${escapeHtml(copy.confirmButton)}</button></form>`,
    },
    done: { title: copy.pageTitle, text: copy.pageText, action: `<a href="${APP_URL}" style="${BTN}">${escapeHtml(copy.back)}</a>` },
    error: { title: '', text: copy.pageError, action: `<a href="${APP_URL}" style="${BTN}">${escapeHtml(copy.back)}</a>` },
  }[state] || {};
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="robots" content="noindex">
<title>Orary</title></head>
<body style="margin:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<div style="max-width:480px;margin:48px auto;padding:0 16px;">
<div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
<div style="background:linear-gradient(135deg,#EC4899,#db2777);padding:24px;text-align:center;">
<img src="${APP_URL}/assets/images/logo5.png" width="44" alt="" style="display:block;margin:0 auto 8px;background:#fff;border-radius:50%;padding:6px;">
<div style="font-size:20px;font-weight:700;color:#fff;">Orary</div></div>
<div style="padding:32px;text-align:center;">
${parts.title ? `<h1 style="margin:0 0 12px;font-size:20px;color:#1e293b;">${escapeHtml(parts.title)}</h1>` : ''}
<p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.6;">${escapeHtml(parts.text)}</p>
${parts.action}
</div></div>
<p style="text-align:center;font-size:12px;color:#94a3b8;margin-top:16px;">${footerHtml()}</p>
</div></body></html>`;
};

module.exports = {
  LANGS,
  pickLang,
  escapeHtml,
  renderBody,
  isAllowedUrl,
  validateContent,
  signUid,
  verifyUid,
  unsubscribeUrl,
  buildAnnouncement,
  unsubscribePage,
};
