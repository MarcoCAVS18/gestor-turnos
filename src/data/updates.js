// src/data/updates.js
// What's new in the app, shown in the notices (src/data/notices/app.js) for a
// month. Never sent to the phone. Changes to visa rules go in the country's own
// file (src/data/visas/au/notices.js).
//
// To add one: put it first. Title and text are localized here, one short line
// each. `to` is the page where the change is; `country` limits it to users of
// that country.

const visaPage = '/statistics/australia88';

export const RECENT_UPDATES = [
  {
    id: 'postcode-check',
    date: '2026-12-14',
    country: 'AU',
    to: '/works',
    title: {
      en: 'Does this job count for your visa?',
      es: '¿Este trabajo cuenta para tu visa?',
      fr: 'Cet emploi compte-t-il pour votre visa ?',
    },
    text: {
      en: 'Add its postcode and type of work, and Orary checks it',
      es: 'Agregá el postcode y el tipo de trabajo, y Orary lo revisa',
      fr: 'Ajoutez le code postal et le type de travail, Orary vérifie',
    },
  },
  {
    id: 'calendar-desktop',
    date: '2026-12-14',
    to: '/calendar',
    title: {
      en: 'New calendar',
      es: 'Calendario nuevo',
      fr: 'Nouveau calendrier',
    },
    text: {
      en: 'On a computer, the month sits beside the day you pick',
      es: 'En la computadora, el mes queda al lado del día que elegís',
      fr: 'Sur ordinateur, le mois est à côté du jour choisi',
    },
  },
  {
    id: 'visa-days-calendar',
    date: '2026-12-14',
    country: 'AU',
    to: visaPage,
    title: {
      en: 'Visa days counted like Home Affairs',
      es: 'Días de visa contados como Home Affairs',
      fr: 'Jours de visa comptés comme Home Affairs',
    },
    text: {
      en: 'Part-time and casual work now adds up properly',
      es: 'El trabajo part-time y casual ahora suma como corresponde',
      fr: 'Le temps partiel et le casual sont maintenant bien comptés',
    },
  },
  {
    id: 'faster-shift-forms',
    date: '2026-12-13',
    to: '/shifts',
    title: {
      en: 'Faster shift forms',
      es: 'Cargar un turno es más rápido',
      fr: 'Saisie des services plus rapide',
    },
    text: {
      en: 'Start from your last shift’s hours and see your pay as you type',
      es: 'Partís del horario de tu último turno y ves la ganancia al instante',
      fr: 'Partez des horaires du dernier service et voyez le gain en direct',
    },
  },
];
