// src/data/announcementTemplates.js
// Ready-made announcements for the /admin composer (AnnouncementComposer).
// Shape per language: { subject, title, body, ctaLabel, ctaUrl }. Body is plain
// text: blank line = new paragraph, **text** = bold. CTA links must be
// https://orary.app (the Cloud Function rejects anything else).

import { WHM_RULES_POST_SLUG } from '../utils/blog';

const blogUrl = (lang) =>
  `https://orary.app${lang === 'en' ? '' : `/${lang}`}/blog/${WHM_RULES_POST_SLUG}`;

export const ANNOUNCEMENT_TEMPLATES = [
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
          'We also changed how Orary counts your days, to follow the Home Affairs rule more closely: a full-time week (5 or more days at the job\'s full-time hours) counts as 7 days; otherwise each day you work counts once at most, in proportion to a standard day. A long shift no longer counts as two days, so you may see fewer days than before. **None of your shifts were lost**, and you can adjust the full-time and standard-day hours in each job.\n\n' +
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
          'También cambiamos cómo Orary cuenta tus días, para seguir más de cerca la regla de Home Affairs: una semana a tiempo completo (5 días o más con las horas de tiempo completo del trabajo) cuenta 7 días; si no, cada día trabajado suma como máximo uno, en proporción a una jornada estándar. Un turno largo ya no cuenta como dos días, así que puede que veas menos días que antes. **No se perdió ninguno de tus turnos**, y podés ajustar las horas de tiempo completo y de jornada estándar en cada trabajo.\n\n' +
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
          "Nous avons aussi changé la façon dont Orary compte tes jours, pour suivre de plus près la règle de Home Affairs : une semaine à temps plein (5 jours ou plus avec les heures à temps plein du travail) compte 7 jours ; sinon, chaque jour travaillé compte au maximum une fois, au prorata d'une journée standard. Un long quart ne compte plus comme deux jours, donc tu verras peut-être moins de jours qu'avant. **Aucun de tes quarts n'a été perdu**, et tu peux ajuster les heures à temps plein et de journée standard dans chaque travail.\n\n" +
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
