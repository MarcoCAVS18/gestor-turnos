// functions/accountEmails.js
//
// The account emails (verify, password reset, email changed, two-step
// verification on, Premium welcome) in en / es / fr, on the one Orary layout
// (emailLayout.js). Pure: each builder returns { subject, html, lang }.
// emailService.js sends them; index.js picks the person's language.
// Spanish uses voseo, French "tu" (as in every Orary email).

const { renderEmail, p, esc } = require('./emailLayout');

const APP_URL = 'https://orary.app';
const LANGS = ['en', 'es', 'fr'];
const DATE_LOCALE = { en: 'en-AU', es: 'es', fr: 'fr' };

const pickLang = (language) => {
  const code = String(language || '').slice(0, 2).toLowerCase();
  return LANGS.includes(code) ? code : 'en';
};
const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || '';
const formatDate = (ms, lang) =>
  new Date(ms).toLocaleDateString(DATE_LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const formatMoney = (cents, currency, lang) => {
  try {
    return new Intl.NumberFormat(DATE_LOCALE[lang], { style: 'currency', currency: String(currency || 'AUD').toUpperCase() }).format(cents / 100);
  } catch {
    return `${(cents / 100).toFixed(2)} ${String(currency || '').toUpperCase()}`;
  }
};

const GREETING = {
  en: (n) => (n ? `Hi ${n},` : 'Hi,'),
  es: (n) => (n ? `Hola ${n},` : 'Hola,'),
  fr: (n) => (n ? `Bonjour ${n},` : 'Bonjour,'),
};

// Why each one arrives: account emails, so no unsubscribe link
const WHY = {
  en: 'This is an email about your Orary account, so it arrives even if you turned off product news.',
  es: 'Es un email sobre tu cuenta de Orary, por eso llega aunque hayas desactivado las novedades.',
  fr: 'C’est un e-mail sur ton compte Orary : il arrive même si tu as désactivé les actualités.',
};

const T = {
  verify: {
    en: {
      subject: 'Confirm your email – Orary', preheader: 'One tap and your account is ready.',
      eyebrow: 'Your account', title: 'Confirm your email',
      body: 'You’re almost there. Tap the button to confirm this email is yours and start logging your shifts.',
      cta: 'Confirm my email', note: 'If you didn’t create an Orary account, ignore this email: nothing happens.',
    },
    es: {
      subject: 'Confirmá tu email – Orary', preheader: 'Un toque y tu cuenta queda lista.',
      eyebrow: 'Tu cuenta', title: 'Confirmá tu email',
      body: 'Ya casi está. Tocá el botón para confirmar que este email es tuyo y empezar a cargar tus turnos.',
      cta: 'Confirmar mi email', note: 'Si no creaste una cuenta en Orary, ignorá este email: no pasa nada.',
    },
    fr: {
      subject: 'Confirme ton e-mail – Orary', preheader: 'Un clic et ton compte est prêt.',
      eyebrow: 'Ton compte', title: 'Confirme ton e-mail',
      body: 'C’est presque fini. Appuie sur le bouton pour confirmer que cet e-mail est le tien et commencer à noter tes services.',
      cta: 'Confirmer mon e-mail', note: 'Si tu n’as pas créé de compte Orary, ignore cet e-mail : il ne se passe rien.',
    },
  },
  reset: {
    en: {
      subject: 'Reset your password – Orary', preheader: 'The link works for 1 hour.',
      eyebrow: 'Your account', title: 'Choose a new password',
      body: 'Someone asked to reset the password of this Orary account. If it was you, choose a new one with the button.',
      account: 'Account', expires: 'The link works for', expiresValue: '1 hour',
      cta: 'Choose a new password', note: 'If you didn’t ask for this, ignore this email: your password stays the same.',
    },
    es: {
      subject: 'Cambiá tu contraseña – Orary', preheader: 'El enlace sirve durante 1 hora.',
      eyebrow: 'Tu cuenta', title: 'Elegí una contraseña nueva',
      body: 'Alguien pidió cambiar la contraseña de esta cuenta de Orary. Si fuiste vos, elegí una nueva con el botón.',
      account: 'Cuenta', expires: 'El enlace sirve durante', expiresValue: '1 hora',
      cta: 'Elegir contraseña nueva', note: 'Si no lo pediste, ignorá este email: tu contraseña sigue igual.',
    },
    fr: {
      subject: 'Change ton mot de passe – Orary', preheader: 'Le lien marche pendant 1 heure.',
      eyebrow: 'Ton compte', title: 'Choisis un nouveau mot de passe',
      body: 'Quelqu’un a demandé à changer le mot de passe de ce compte Orary. Si c’était toi, choisis-en un nouveau avec le bouton.',
      account: 'Compte', expires: 'Le lien marche pendant', expiresValue: '1 heure',
      cta: 'Choisir un nouveau mot de passe', note: 'Si tu ne l’as pas demandé, ignore cet e-mail : ton mot de passe reste le même.',
    },
  },
  emailChange: {
    en: {
      subject: 'Your Orary email changed', preheader: 'From now on you sign in with your new address.',
      eyebrow: 'Your account', title: 'Your email changed',
      body: 'The email of your Orary account was changed. From now on you sign in with the new address.',
      before: 'Before', now: 'Now',
      cta: 'It wasn’t me', note: 'If you didn’t make this change, reset your password now with the button, or write to support@orary.app.',
    },
    es: {
      subject: 'Cambió el email de tu cuenta de Orary', preheader: 'Desde ahora entrás con tu dirección nueva.',
      eyebrow: 'Tu cuenta', title: 'Cambió tu email',
      body: 'Se cambió el email de tu cuenta de Orary. Desde ahora entrás con la dirección nueva.',
      before: 'Antes', now: 'Ahora',
      cta: 'No fui yo', note: 'Si no hiciste este cambio, cambiá tu contraseña ya con el botón, o escribinos a support@orary.app.',
    },
    fr: {
      subject: 'L’e-mail de ton compte Orary a changé', preheader: 'Désormais, tu te connectes avec ta nouvelle adresse.',
      eyebrow: 'Ton compte', title: 'Ton e-mail a changé',
      body: 'L’e-mail de ton compte Orary a été modifié. Désormais, tu te connectes avec la nouvelle adresse.',
      before: 'Avant', now: 'Maintenant',
      cta: 'Ce n’était pas moi', note: 'Si tu n’as pas fait ce changement, change ton mot de passe tout de suite avec le bouton, ou écris à support@orary.app.',
    },
  },
  mfa: {
    en: {
      subject: 'Two-step verification is on – Orary', preheader: 'Your account now asks for a second step to sign in.',
      eyebrow: 'Security', title: 'Two-step verification is on',
      body: 'From now on, signing in to Orary asks for a second step besides your password. Your shifts, payslips and visa days are safer.',
      status: 'Two-step verification', statusValue: 'On', keep: 'Keep handy', keepValue: 'Your authenticator app',
      cta: 'Open Orary', note: 'If you didn’t turn this on, reset your password now and write to support@orary.app.',
    },
    es: {
      subject: 'Activaste la verificación en dos pasos – Orary', preheader: 'Tu cuenta ahora pide un segundo paso para entrar.',
      eyebrow: 'Seguridad', title: 'Activaste la verificación en dos pasos',
      body: 'Desde ahora, para entrar a Orary te va a pedir un segundo paso además de tu contraseña. Tus turnos, recibos y días de visa quedan más protegidos.',
      status: 'Verificación en dos pasos', statusValue: 'Activa', keep: 'Tené a mano', keepValue: 'Tu app de autenticación',
      cta: 'Abrir Orary', note: 'Si no la activaste vos, cambiá tu contraseña ya y escribinos a support@orary.app.',
    },
    fr: {
      subject: 'Tu as activé la validation en deux étapes – Orary', preheader: 'Ton compte demande maintenant une deuxième étape pour te connecter.',
      eyebrow: 'Sécurité', title: 'Tu as activé la validation en deux étapes',
      body: 'Désormais, pour te connecter à Orary, une deuxième étape est demandée en plus de ton mot de passe. Tes services, bulletins et jours de visa sont mieux protégés.',
      status: 'Validation en deux étapes', statusValue: 'Activée', keep: 'Garde à portée', keepValue: 'Ton appli d’authentification',
      cta: 'Ouvrir Orary', note: 'Si ce n’est pas toi qui l’as activée, change ton mot de passe tout de suite et écris à support@orary.app.',
    },
  },
  premium: {
    en: {
      subject: 'Welcome to Orary Premium', preheader: 'Your Premium is on. Here’s what you get.',
      eyebrow: 'Premium', title: 'Welcome to Premium',
      body: 'Your subscription is on. Thanks for backing a project made by one person: it keeps Orary going.',
      plan: 'Plan', paid: 'Paid', renews: 'Renews on', invoice: 'Invoice',
      includes: 'What you get: unlimited Live mode, PDF, Excel and image reports, advanced statistics, dark mode and your payslips saved in your account.',
      cta: 'See my invoice', ctaApp: 'Open Orary',
      note: 'You can manage or cancel your subscription anytime from Premium in the app.',
    },
    es: {
      subject: 'Ya tenés Orary Premium', preheader: 'Tu Premium ya está activo. Esto es lo que suma.',
      eyebrow: 'Premium', title: 'Ya tenés Premium',
      body: 'Tu suscripción ya está activa. Gracias por apoyar un proyecto hecho por una sola persona: es lo que mantiene vivo a Orary.',
      plan: 'Plan', paid: 'Pagaste', renews: 'Se renueva el', invoice: 'Factura',
      includes: 'Lo que suma: Modo Live sin límite, reportes en PDF, Excel e imagen, estadísticas avanzadas, modo oscuro y tus recibos guardados en tu cuenta.',
      cta: 'Ver mi factura', ctaApp: 'Abrir Orary',
      note: 'Podés gestionar o cancelar tu suscripción cuando quieras desde Premium, en la app.',
    },
    fr: {
      subject: 'Bienvenue dans Orary Premium', preheader: 'Ton Premium est actif. Voici ce qu’il t’apporte.',
      eyebrow: 'Premium', title: 'Bienvenue dans Premium',
      body: 'Ton abonnement est actif. Merci de soutenir un projet fait par une seule personne : c’est ce qui fait vivre Orary.',
      plan: 'Formule', paid: 'Payé', renews: 'Renouvellement le', invoice: 'Facture',
      includes: 'Ce qu’il t’apporte : le mode Live sans limite, les rapports PDF, Excel et image, les statistiques avancées, le mode sombre et tes bulletins enregistrés dans ton compte.',
      cta: 'Voir ma facture', ctaApp: 'Ouvrir Orary',
      note: 'Tu peux gérer ou annuler ton abonnement à tout moment depuis Premium, dans l’appli.',
    },
  },
};

const build = (lang, c, { greetingName, paragraphs, facts, cta, link = false, signature = false, note }) => ({
  lang,
  subject: c.subject,
  html: renderEmail({
    lang,
    preheader: c.preheader,
    eyebrow: c.eyebrow,
    title: c.title,
    intro: [GREETING[lang](firstName(greetingName)), ...paragraphs].map(p).join(''),
    facts,
    cta,
    link,
    note: esc(note ?? c.note),
    signature,
    why: WHY[lang],
  }),
});

/** Confirm the address after signing up. */
function verificationEmail({ language, displayName, link }) {
  const lang = pickLang(language);
  const c = T.verify[lang];
  return build(lang, c, { greetingName: displayName, paragraphs: [c.body], cta: { label: c.cta, url: link }, link: true });
}

/** Forgotten password. No name: anyone can ask for it with an address. */
function passwordResetEmail({ language, email, link }) {
  const lang = pickLang(language);
  const c = T.reset[lang];
  return build(lang, c, {
    paragraphs: [c.body],
    facts: [{ label: c.account, value: email }, { label: c.expires, value: c.expiresValue }],
    cta: { label: c.cta, url: link },
    link: true,
  });
}

/** Sent to the OLD address when the account email changes. */
function emailChangeEmail({ language, displayName, oldEmail, newEmail }) {
  const lang = pickLang(language);
  const c = T.emailChange[lang];
  return build(lang, c, {
    greetingName: displayName,
    paragraphs: [c.body],
    facts: [{ label: c.before, value: oldEmail }, { label: c.now, value: newEmail }],
    cta: { label: c.cta, url: `${APP_URL}/forgot-password` },
  });
}

/** Two-step verification turned on. */
function mfaEnabledEmail({ language, displayName }) {
  const lang = pickLang(language);
  const c = T.mfa[lang];
  return build(lang, c, {
    greetingName: displayName,
    paragraphs: [c.body],
    facts: [{ label: c.status, value: c.statusValue }, { label: c.keep, value: c.keepValue }],
    cta: { label: c.cta, url: `${APP_URL}/dashboard` },
  });
}

/** First paid invoice of a subscription. amountCents may be 0 (then not shown). */
function premiumWelcomeEmail({ language, displayName, amountCents, currency, renewsAt, invoiceUrl }) {
  const lang = pickLang(language);
  const c = T.premium[lang];
  const facts = [{ label: c.plan, value: 'Orary Premium' }];
  if (amountCents > 0) facts.push({ label: c.paid, value: formatMoney(amountCents, currency, lang) });
  if (renewsAt) facts.push({ label: c.renews, value: formatDate(renewsAt, lang) });
  return build(lang, c, {
    greetingName: displayName,
    paragraphs: [c.body, c.includes],
    facts,
    cta: invoiceUrl ? { label: c.cta, url: invoiceUrl } : { label: c.ctaApp, url: `${APP_URL}/premium` },
    signature: true,
  });
}

module.exports = {
  pickLang,
  verificationEmail,
  passwordResetEmail,
  emailChangeEmail,
  mfaEnabledEmail,
  premiumWelcomeEmail,
};
