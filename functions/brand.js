// functions/brand.js
// Sender identity shown in every email footer and on the unsubscribe page.
// Anti-spam laws (AU Spam Act, NZ UEMA, EU/Sweden) ask commercial emails to
// identify the sender and give a way to contact them. Orary is not an
// incorporated company, so no "Inc.". Change it here only.

const BRAND = {
  name: 'Orary',
  location: 'Strömstad, Sweden',
  supportEmail: 'support@orary.app',
};

/** Footer line as HTML: © year · name · location · support link. */
const footerHtml = (year = new Date().getFullYear()) =>
  `© ${year} ${BRAND.name} · ${BRAND.location} · `
  + `<a href="mailto:${BRAND.supportEmail}" style="color:#94a3b8;text-decoration:underline;">${BRAND.supportEmail}</a>`;

module.exports = { BRAND, footerHtml };
