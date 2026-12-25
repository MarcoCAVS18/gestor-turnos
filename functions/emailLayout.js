// functions/emailLayout.js
//
// The one Orary email layout. Every email is built from the same parts as
// the app and the site, so it reads as Orary and not as a SaaS template:
//   - the header is the landing / login background (shift cards on plum,
//     /assets/email/header.jpg) with the title in white over it, like the hero;
//   - figures go in a "shift card": coloured dot, label, small hint, value on
//     the right, the way Recent activity and the shift lists show them;
//   - one pink button, a pink-ruled note like Marco's story on the landing,
//     Marco's signature when it is a person writing, and the navy footer of
//     the landing.
// Tables and inline CSS (Gmail, Outlook), 600 px, Poppins where the client
// loads it (Apple Mail, iOS), Helvetica / Arial elsewhere. No SVG.
//
// renderEmail({ lang, preheader, eyebrow, title, intro, facts, cta, link,
//               note, signature, why, unsubscribe }) → html
//   intro / note: HTML already escaped (use p() / esc() below)
//   facts: [{ label, hint?, value, dot? }]   cta: { label, url }
//   link: true → "if the button doesn't work" with the URL (auth emails)
//   unsubscribe: { url, label } only for news, never for account emails

const { BRAND } = require('./brand');

const ASSETS = 'https://orary.app/assets/email';
const FONT = "'Poppins',Helvetica,Arial,sans-serif";

const C = {
  page: '#f3f4f6', // the app background (gray-100)
  card: '#ffffff',
  line: '#e2e8f0',
  navy: '#0f172a',
  text: '#475569',
  soft: '#94a3b8',
  pink: '#db2777',
  pinkLight: '#f9a8d4',
  pinkWash: '#fdf2f8',
  plum: '#3d0d32', // header fallback when images are off
};

// Same dot colours as the works in the app
const DOTS = ['#EC4899', '#6366F1', '#10B981', '#F59E0B', '#0EA5E9'];

const esc = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const P_STYLE = `margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:1.65;color:${C.text};`;
const bold = (html) => html.replace(/\*\*(.+?)\*\*/g, `<strong style="color:${C.navy};">$1</strong>`);

/** Plain text → one paragraph; **bold** allowed. */
const p = (text) => `<p style="${P_STYLE}">${bold(esc(text))}</p>`;

/** Plain text with blank lines between paragraphs and single line breaks (announcements). */
const paragraphs = (text) =>
  String(text || '').trim().split(/\n\s*\n/)
    .map((para) => `<p style="${P_STYLE}">${bold(esc(para.trim())).replace(/\n/g, '<br>')}</p>`)
    .join('\n');

const COPY = {
  en: {
    tagline: 'Know exactly what you earned',
    privacy: 'Privacy',
    help: 'Help',
    fallback: "If the button doesn't work, copy this link:",
    signature: '— Marco, who makes Orary',
  },
  es: {
    tagline: 'Sabé exactamente cuánto ganaste',
    privacy: 'Privacidad',
    help: 'Ayuda',
    fallback: 'Si el botón no funciona, copiá este enlace:',
    signature: '— Marco, el que hace Orary',
  },
  fr: {
    tagline: 'Sache exactement combien tu as gagné',
    privacy: 'Confidentialité',
    help: 'Aide',
    fallback: 'Si le bouton ne marche pas, copie ce lien :',
    signature: '— Marco, qui fait Orary',
  },
};

const header = ({ eyebrow, title }) => `
  <tr>
    <td background="${ASSETS}/header.jpg" bgcolor="${C.plum}" style="background-color:${C.plum};background-image:url('${ASSETS}/header.jpg');background-size:cover;background-position:center;padding:28px 32px 30px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle" style="padding-right:10px;"><img src="${ASSETS}/logo-white.png" width="44" height="22" alt="" style="display:block;border:0;width:44px;height:22px;"></td>
        <td valign="middle" style="font-family:${FONT};font-size:20px;font-weight:700;color:#ffffff;letter-spacing:-0.3px;">Orary<span style="color:${C.pinkLight};">.</span></td>
      </tr></table>
      ${eyebrow ? `<p style="margin:40px 0 6px;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:${C.pinkLight};">${esc(eyebrow)}</p>` : '<div style="height:40px;line-height:40px;font-size:1px;">&nbsp;</div>'}
      <h1 class="o-title" style="margin:0;font-family:${FONT};font-size:26px;line-height:1.25;font-weight:700;letter-spacing:-0.5px;color:#ffffff;">${esc(title)}</h1>
    </td>
  </tr>`;

// A shift card: dot · label (+ hint underneath) · value on the right
const factsCard = (facts) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 24px;background-color:#f8fafc;border:1px solid ${C.line};border-radius:14px;">
    ${facts.map((f, i) => `
    <tr>
      <td width="22" valign="top" style="padding:${i ? '12px' : '16px'} 0 ${i === facts.length - 1 ? '16px' : '12px'} 18px;${i ? `border-top:1px solid ${C.line};` : ''}">
        <div style="width:8px;height:8px;margin-top:7px;border-radius:4px;background-color:${f.dot || DOTS[i % DOTS.length]};font-size:1px;line-height:1px;">&nbsp;</div>
      </td>
      <td valign="top" style="padding:${i ? '12px' : '16px'} 8px ${i === facts.length - 1 ? '16px' : '12px'} 4px;${i ? `border-top:1px solid ${C.line};` : ''}font-family:${FONT};">
        <div style="font-size:14px;font-weight:600;color:${C.navy};">${esc(f.label)}</div>
        ${f.hint ? `<div style="font-size:12px;color:${C.soft};padding-top:2px;">${esc(f.hint)}</div>` : ''}
      </td>
      <td valign="top" align="right" style="padding:${i ? '12px' : '16px'} 18px ${i === facts.length - 1 ? '16px' : '12px'} 8px;${i ? `border-top:1px solid ${C.line};` : ''}font-family:${FONT};font-size:16px;font-weight:700;color:${C.pink};white-space:nowrap;">${esc(f.value)}</td>
    </tr>`).join('')}
  </table>`;

const button = ({ label, url }) => `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 8px;"><tr>
    <td bgcolor="${C.pink}" style="background-color:${C.pink};border-radius:10px;">
      <a href="${esc(url)}" target="_blank" rel="noopener" style="display:inline-block;padding:14px 26px;font-family:${FONT};font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px;">${esc(label)}&nbsp;&rarr;</a>
    </td>
  </tr></table>`;

const footer = ({ lang, why, unsubscribe }) => {
  const c = COPY[lang];
  const link = (href, text, color = C.soft) => `<a href="${esc(href)}" target="_blank" rel="noopener" style="color:${color};text-decoration:none;">${esc(text)}</a>`;
  return `
  <tr>
    <td bgcolor="${C.navy}" style="background-color:${C.navy};padding:24px 32px 26px;font-family:${FONT};">
      <p style="margin:0;font-size:15px;font-weight:700;color:#ffffff;">Orary<span style="color:${C.pinkLight};">.</span> <span style="font-weight:400;font-size:13px;color:${C.soft};">&nbsp;${esc(c.tagline)}</span></p>
      <p style="margin:10px 0 0;font-size:12px;color:${C.soft};">
        ${link('https://orary.app', 'orary.app', '#ffffff')} &nbsp;·&nbsp; ${link('https://orary.app/privacy', c.privacy)} &nbsp;·&nbsp; ${link(`mailto:${BRAND.supportEmail}`, c.help)}
      </p>
      ${why ? `<p style="margin:16px 0 0;font-size:11px;line-height:1.6;color:#64748b;">${esc(why)}</p>` : ''}
      ${unsubscribe ? `<p style="margin:8px 0 0;font-size:11px;">${link(unsubscribe.url, unsubscribe.label, C.soft).replace('text-decoration:none', 'text-decoration:underline')}</p>` : ''}
      <p style="margin:12px 0 0;font-size:11px;color:#64748b;">© ${new Date().getFullYear()} ${esc(BRAND.name)} · ${esc(BRAND.location)}</p>
    </td>
  </tr>`;
};

/** The whole email. See the top of this file for the fields. */
function renderEmail({ lang = 'en', preheader = '', eyebrow, title, intro = '', facts, cta, link = false, note, signature = false, why, unsubscribe }) {
  const l = COPY[lang] ? lang : 'en';
  const c = COPY[l];
  return `<!DOCTYPE html>
<html lang="${l}" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${esc(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet">
<style>
  @media only screen and (max-width:620px){
    .o-pad{padding-left:22px !important;padding-right:22px !important;}
    .o-title{font-size:23px !important;}
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:${C.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${C.page};">${esc(preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background-color:${C.page};">
<tr><td align="center" style="padding:28px 12px 36px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:${C.card};border:1px solid ${C.line};border-radius:16px;overflow:hidden;">
    ${header({ eyebrow, title })}
    <tr>
      <td class="o-pad" style="padding:30px 32px 10px;">
        ${intro}
        ${facts && facts.length ? factsCard(facts) : ''}
        ${cta ? button(cta) : ''}
        ${cta && link ? `<p style="margin:14px 0 0;font-family:${FONT};font-size:12px;line-height:1.6;color:${C.soft};word-break:break-all;">${esc(c.fallback)}<br><a href="${esc(cta.url)}" style="color:${C.text};">${esc(cta.url)}</a></p>` : ''}
        ${note ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 0;"><tr><td style="border-left:3px solid ${C.pink};background-color:${C.pinkWash};padding:12px 16px;font-family:${FONT};font-size:13px;line-height:1.6;color:${C.text};border-radius:0 10px 10px 0;">${note}</td></tr></table>` : ''}
        ${signature ? `<p style="margin:26px 0 0;font-family:${FONT};font-size:13px;font-weight:700;color:${C.navy};">${esc(c.signature)}</p>` : ''}
        <div style="height:24px;line-height:24px;font-size:1px;">&nbsp;</div>
      </td>
    </tr>
    ${footer({ lang: l, why, unsubscribe })}
  </table>
</td></tr>
</table>
</body>
</html>`;
}

module.exports = { renderEmail, p, paragraphs, esc, COPY, COLORS: C };
