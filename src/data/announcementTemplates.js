// src/data/announcementTemplates.js
// Ready-made announcements for the /admin composer (AnnouncementComposer).
// Shape per language: { subject, title, body, ctaLabel, ctaUrl }. Body is plain
// text: blank line = new paragraph, **text** = bold. CTA links must be
// https://orary.app (the Cloud Function rejects anything else).

import { WHM_RULES_POST_SLUG } from '../utils/blog';

// Opens the new-job form (Works page, ?new=work); kept through the login page.
const FIRST_JOB_URL = 'https://orary.app/works?new=work';

const blogUrl = (lang) =>
  `https://orary.app${lang === 'en' ? '' : `/${lang}`}/blog/${WHM_RULES_POST_SLUG}`;

export const ANNOUNCEMENT_TEMPLATES = [
  {
    // For the "Never logged a shift" segment.
    id: 'first-job',
    label: 'Activation: add your first job',
    content: {
      en: {
        subject: '2 minutes to see what you earn this week',
        title: 'Your first job takes 2 minutes',
        body:
          "You created your Orary account but haven't logged a shift yet. The first step is the quickest one: add the job you work at.\n\n" +
          '**A name and your hourly rate, and you are done.** Weekend, night and public holiday rates are optional, and you can add them later.\n\n' +
          'From there, every shift you log shows what you earned that day and that week, and how many hours you have done, so you can check your payslip at a glance.\n\n' +
          'On a Working Holiday visa in Australia? Mark the job as eligible and Orary counts your visa days too.',
        ctaLabel: 'Add my first job',
        ctaUrl: FIRST_JOB_URL,
      },
      es: {
        subject: '2 minutos para ver cuánto ganás esta semana',
        title: 'Tu primer trabajo se carga en 2 minutos',
        body:
          'Creaste tu cuenta en Orary pero todavía no cargaste ningún turno. El primer paso es el más rápido: agregá el trabajo donde estás.\n\n' +
          '**Un nombre y tu tarifa por hora, y listo.** Las tarifas de fin de semana, noche y feriados son opcionales y las podés sumar después.\n\n' +
          'Desde ahí, cada turno que cargues te muestra cuánto ganaste ese día y esa semana, y cuántas horas llevás, así controlás tu recibo de sueldo de un vistazo.\n\n' +
          '¿Tenés la Working Holiday Visa de Australia? Marcá el trabajo como válido y Orary también cuenta tus días de visa.',
        ctaLabel: 'Agregar mi primer trabajo',
        ctaUrl: FIRST_JOB_URL,
      },
      fr: {
        subject: '2 minutes pour voir ce que tu gagnes cette semaine',
        title: 'Ton premier emploi se crée en 2 minutes',
        body:
          "Tu as créé ton compte Orary mais tu n'as encore saisi aucun service. La première étape est la plus rapide : ajoute l'emploi où tu travailles.\n\n" +
          "**Un nom et ton taux horaire, c'est tout.** Les taux du week-end, de nuit et des jours fériés sont facultatifs, tu peux les ajouter plus tard.\n\n" +
          "Ensuite, chaque service saisi te montre ce que tu as gagné ce jour-là et cette semaine, et combien d'heures tu as faites, pour vérifier ta fiche de paie d'un coup d'œil.\n\n" +
          "Tu as un visa Working Holiday en Australie ? Marque l'emploi comme éligible et Orary compte aussi tes jours de visa.",
        ctaLabel: 'Ajouter mon premier emploi',
        ctaUrl: FIRST_JOB_URL,
      },
    },
  },
  {
    id: 'whv-120-days',
    label: 'WHV: 120 days from March 2027',
    content: {
      en: {
        subject: 'Second Working Holiday visa: 120 days from 1 March 2027',
        title: 'Your second visa now needs 120 days',
        body:
          'From **1 March 2027**, a second Working Holiday visa (subclass 417 and 462) needs **120 days** of specified work instead of 88.\n\n' +
          'If you finish your 88 days and lodge your application by **28 February 2027**, the old rule still applies. Days you have already worked count toward the 120.\n\n' +
          'We also changed how Orary counts your days to follow the Home Affairs method: it counts calendar days, not shifts. With a 5-day full-time week, each normal day you work is worth 1.4 days (the weekend is included pro rata), up to 7 a week, and a long shift is still one day. Casual and part-time work count the same way. If full-time in your role is fewer days, like three 12-hour shifts, set it on the job. Your total may change, but **none of your shifts were lost**.\n\n' +
          'Second and third visas also need a registration and an invitation now. Orary already counts to 120. If you are lodging by 28 February with 88 days, choose that option in Settings → Working Holiday Visa.',
        ctaLabel: 'Read what changed',
        ctaUrl: blogUrl('en'),
      },
      es: {
        subject: 'Segunda Working Holiday Visa: 120 días desde el 1 de marzo de 2027',
        title: 'Tu segunda visa ahora pide 120 días',
        body:
          'Desde el **1 de marzo de 2027**, la segunda Working Holiday Visa (subclase 417 y 462) pide **120 días** de trabajo especificado en vez de 88.\n\n' +
          'Si terminás tus 88 días y presentás la solicitud hasta el **28 de febrero de 2027**, se mantiene la regla anterior. Los días que ya trabajaste cuentan para los 120.\n\n' +
          'También cambiamos cómo Orary cuenta tus días para seguir el método de Home Affairs: se cuentan días calendario, no turnos. Con una semana completa de 5 días, cada jornada normal que trabajás vale 1,4 días (el fin de semana se incluye en proporción), hasta 7 por semana, y un turno largo sigue siendo un día. El trabajo casual y part-time cuenta igual. Si en tu puesto la jornada completa son menos días, como tres turnos de 12 horas, configuralo en el trabajo. Tu total puede cambiar, pero **no se perdió ninguno de tus turnos**.\n\n' +
          'La segunda y la tercera visa ahora también requieren registro e invitación. Orary ya cuenta hasta 120. Si vas a presentar hasta el 28 de febrero con 88 días, elegí esa opción en Ajustes → Working Holiday Visa.',
        ctaLabel: 'Leé qué cambió',
        ctaUrl: blogUrl('es'),
      },
      fr: {
        subject: 'Deuxième visa Working Holiday : 120 jours à partir du 1er mars 2027',
        title: 'Ton deuxième visa demande maintenant 120 jours',
        body:
          'À partir du **1er mars 2027**, un deuxième visa Working Holiday (sous-classes 417 et 462) demande **120 jours** de travail spécifié au lieu de 88.\n\n' +
          "Si tu termines tes 88 jours et déposes ta demande avant le **28 février 2027** inclus, l'ancienne règle s'applique encore. Les jours déjà travaillés comptent pour les 120.\n\n" +
          "Nous avons aussi changé la façon dont Orary compte tes jours pour suivre la méthode de Home Affairs : on compte des jours calendaires, pas des services. Avec une semaine à temps plein de 5 jours, chaque journée normale travaillée vaut 1,4 jour (le week-end est inclus au prorata), jusqu'à 7 par semaine, et un long service reste une journée. Le travail occasionnel et à temps partiel compte pareil. Si le temps plein à ton poste compte moins de jours, comme trois services de 12 heures, règle-le sur l'emploi. Ton total peut changer, mais **aucun de tes services n'a été perdu**.\n\n" +
          "Les deuxième et troisième visas demandent aussi une inscription et une invitation. Orary compte déjà jusqu'à 120. Si tu déposes avant le 28 février avec 88 jours, choisis cette option dans Paramètres → Working Holiday Visa.",
        ctaLabel: 'Voir ce qui change',
        ctaUrl: blogUrl('fr'),
      },
    },
  },
];

export const EMPTY_ANNOUNCEMENT = {
  en: { subject: '', title: '', body: '', ctaLabel: '', ctaUrl: '' },
  es: { subject: '', title: '', body: '', ctaLabel: '', ctaUrl: '' },
  fr: { subject: '', title: '', body: '', ctaLabel: '', ctaUrl: '' },
};
