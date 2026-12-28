// functions/broadcasts.js
// Notices the admin sends to every user's bell (adminSendBroadcast). They only
// show inside the app: no push, no email. The live ones sit in one document,
// app_notices/current, so sending is one write and each app reads one document.
// Pure helpers only, tested without Firebase.

const LANGS = ['en', 'es', 'fr'];
const LIMITS = { title: 80, text: 200 };
const MAX_LIVE = 3;
// Where tapping a notice may lead. '' = nowhere, it only counts as read.
const LINKS = ['', '/about#feedback', '/calendar', '/premium'];

/**
 * Validates { content: { en, es?, fr? }, to? }. English is required and is what
 * users of a language left empty get.
 * @returns {{ ok: true, broadcast: { title, text, to } } | { ok: false, error: string }}
 */
const validateBroadcast = (raw) => {
  const title = {};
  const text = {};
  for (const lang of LANGS) {
    const src = raw?.content?.[lang] || {};
    const entry = {};
    for (const [key, max] of Object.entries(LIMITS)) {
      entry[key] = typeof src[key] === 'string' ? src[key].trim() : '';
      if (entry[key].length > max) return { ok: false, error: `${lang}.${key} is too long (max ${max}).` };
    }
    if (!entry.title && !entry.text && lang !== 'en') continue;
    if (!entry.title || !entry.text) return { ok: false, error: `${lang}: title and text are required.` };
    title[lang] = entry.title;
    text[lang] = entry.text;
  }
  const to = raw?.to || '';
  if (!LINKS.includes(to)) return { ok: false, error: 'Unknown link.' };
  return { ok: true, broadcast: { title, text, to } };
};

/** Newest first; the oldest drop out. */
const addBroadcast = (items, item) => [item, ...(items || [])].slice(0, MAX_LIVE);

const removeBroadcast = (items, id) => (items || []).filter((item) => item.id !== id);

module.exports = { validateBroadcast, addBroadcast, removeBroadcast, LINKS, MAX_LIVE };
