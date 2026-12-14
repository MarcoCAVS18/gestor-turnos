// src/data/updates.js
// Changelog data for the dashboard "Novedades" (What's new) card.
//
// Each entry's title/description is localized inline (en/es/fr) so the changelog
// content lives together and stays out of the UI translation.json — same approach
// as the blog (see the no-hardcoded-text memory exception for content data).
//
// To add an update: prepend an entry to RECENT_UPDATES (newest first). Move items
// from UPCOMING_UPDATES to RECENT_UPDATES with a `date` once they ship.
// Optional: `important: true` pins it as a highlighted notice; `blogSlug` adds a
// "read more" link to that Blogary article in the user's language.

import { WHM_RULES_POST_SLUG } from '../utils/blog';

export const RECENT_UPDATES = [
  {
    id: 'whv-120-days',
    date: '2026-12-14',
    important: true,
    blogSlug: WHM_RULES_POST_SLUG,
    title: {
      en: 'Second visa: 120 days from 1 March 2027',
      es: 'Segunda visa: 120 días desde el 1/3/2027',
      fr: 'Deuxième visa : 120 jours dès le 1/3/2027',
    },
    description: {
      en: 'The tracker now counts toward 120 days. Lodging by 28 February 2027 with 88 days? Choose the old rule in Settings. You also need to register first.',
      es: 'El tracker ahora cuenta hacia 120 días. ¿Presentás hasta el 28/2/2027 con 88 días? Elegí la regla vieja en Ajustes. Además hay que registrarse antes.',
      fr: 'Le suivi compte désormais vers 120 jours. Tu déposes avant le 28/2/2027 avec 88 jours ? Choisis l’ancienne règle dans les Paramètres. Il faut aussi s’inscrire avant.',
    },
  },
  {
    id: 'postcode-check',
    date: '2026-12-14',
    title: {
      en: 'Does this job count for your visa?',
      es: '¿Este trabajo cuenta para tu visa?',
      fr: 'Cet emploi compte-t-il pour ton visa ?',
    },
    description: {
      en: 'Add the postcode and type of work to a job and Orary checks it against the Home Affairs tables for your 417 or 462.',
      es: 'Agregá el postcode y el tipo de trabajo a un trabajo y Orary lo compara con las tablas de Home Affairs para tu 417 o 462.',
      fr: 'Ajoute le code postal et le type de travail à un emploi et Orary le vérifie avec les tables de Home Affairs pour ton 417 ou 462.',
    },
  },
  {
    id: 'visa-days-calendar',
    date: '2026-12-14',
    title: {
      en: 'Visa days counted like Home Affairs',
      es: 'Días de visa contados como Home Affairs',
      fr: 'Jours de visa comptés comme Home Affairs',
    },
    description: {
      en: 'Each normal day you work now counts 1.4 calendar days (weekend included), up to 7 a week, so part-time and casual work add up properly. Set full-time days and the normal day on each job.',
      es: 'Cada jornada normal que trabajás ahora cuenta 1,4 días calendario (fin de semana incluido), hasta 7 por semana, así el part-time y el casual suman bien. Configurá los días de tiempo completo y la jornada normal en cada trabajo.',
      fr: 'Chaque journée normale travaillée compte maintenant 1,4 jour calendaire (week-end inclus), jusqu’à 7 par semaine : le temps partiel et l’occasionnel comptent enfin correctement. Règle les jours à temps plein et la journée normale sur chaque emploi.',
    },
  },
  {
    id: 'calendar-desktop',
    date: '2026-12-14',
    title: {
      en: 'Calendar and delivery stats, redesigned',
      es: 'Calendario y estadísticas de delivery, renovados',
      fr: 'Calendrier et stats de livraison repensés',
    },
    description: {
      en: 'On desktop the month sits beside the day you pick. Delivery stats lead with what you kept: net per hour, per order and fuel per km.',
      es: 'En escritorio el mes queda al lado del día que elegís. Las estadísticas de delivery arrancan por lo que te quedó: neto por hora, por pedido y combustible por km.',
      fr: 'Sur ordinateur, le mois est à côté du jour choisi. Les stats de livraison montrent d’abord ce que tu gardes : net par heure, par commande et carburant par km.',
    },
  },
  {
    id: 'faster-shift-forms',
    date: '2026-12-13',
    title: {
      en: 'Faster shift and job forms',
      es: 'Formularios de turno y trabajo más rápidos',
      fr: 'Formulaires de quart et d’emploi plus rapides',
    },
    description: {
      en: 'Pick the job, date and times with one tap, see your pay update as you type, and start from your last shift’s hours.',
      es: 'Elegí trabajo, fecha y horario con un toque, mirá tu pago actualizarse mientras escribís y arrancá con el horario de tu último turno.',
      fr: 'Choisis l’emploi, la date et les heures en un geste, vois ta paie se mettre à jour en direct et pars des horaires de ton dernier quart.',
    },
  },
  {
    id: 'share-visa-stories',
    date: '2026-12-11',
    title: {
      en: 'Share your visa progress',
      es: 'Compartí tu progreso de visa',
      fr: 'Partage ta progression de visa',
    },
    description: {
      en: 'Four story designs with your days, your goal and your profile photo, ready for Instagram.',
      es: 'Cuatro diseños de historia con tus días, tu meta y tu foto de perfil, listos para Instagram.',
      fr: 'Quatre designs de story avec tes jours, ton objectif et ta photo de profil, prêts pour Instagram.',
    },
  },
  {
    id: 'visa-finish-line',
    date: '2026-12-10',
    title: {
      en: 'Your visa finish line',
      es: 'Tu línea de meta de la visa',
      fr: 'Ta ligne d’arrivée du visa',
    },
    description: {
      en: 'See the exact day you’ll reach your goal from your roster, and what this week still needs to count as a full week.',
      es: 'Mirá el día exacto en que llegás a tu meta según tus turnos cargados, y qué le falta a esta semana para contar como semana completa.',
      fr: 'Vois le jour exact où tu atteindras ton objectif selon tes quarts prévus, et ce qu’il manque à cette semaine pour compter comme complète.',
    },
  },
  {
    id: 'per-job-taxes',
    date: '2026-09-02',
    title: {
      en: 'Different tax rates per job',
      es: 'Impuestos distintos por trabajo',
      fr: 'Taux d’imposition différents par emploi',
    },
    description: {
      en: 'Set your own tax rate for each job in Settings. Upload a payslip and Orary can suggest the right rate automatically.',
      es: 'Configurá una tasa de impuestos propia para cada trabajo en Ajustes. Subí un recibo y Orary te puede sugerir el valor correcto automáticamente.',
      fr: 'Définis ton propre taux d’imposition pour chaque emploi dans les Paramètres. Télécharge un bulletin de paie et Orary peut suggérer le bon taux automatiquement.',
    },
  },
  {
    id: 'whv-year-tracker',
    date: '2026-08-31',
    title: {
      en: 'Working Holiday Visa, year by year',
      es: 'Working Holiday Visa, año por año',
      fr: 'Working Holiday Visa, année par année',
    },
    description: {
      en: 'A dedicated page for your 88-day tracker: weekly and monthly breakdowns, plus one tap to switch to Year 2 once it’s approved.',
      es: 'Una página dedicada para tu contador de 88 días: desglose semanal y mensual, y un botón para pasar al Año 2 apenas te lo aprueben.',
      fr: 'Une page dédiée à ton compteur de 88 jours : détail hebdomadaire et mensuel, et un bouton pour passer à l’Année 2 dès son approbation.',
    },
  },
  {
    id: 'shift-reminders',
    date: '2026-06-18',
    title: {
      en: 'Shift reminders',
      es: 'Recordatorios de turnos',
      fr: 'Rappels de quarts',
    },
    description: {
      en: 'Get notified before your next shift starts, plus an optional daily reminder to log your day.',
      es: 'Recibí un aviso antes de tu próximo turno, más un recordatorio diario opcional para registrar tu día.',
      fr: 'Reçois une alerte avant ton prochain quart, plus un rappel quotidien optionnel pour noter ta journée.',
    },
  },
  {
    id: 'dashboard-redesign',
    date: '2026-06-17',
    title: {
      en: 'Redesigned home',
      es: 'Inicio rediseñado',
      fr: 'Accueil repensé',
    },
    description: {
      en: 'We reorganized the cards so you see shifts, earnings and news at a glance.',
      es: 'Reorganizamos las tarjetas para ver turnos, ganancias y novedades de un vistazo.',
      fr: 'Cartes réorganisées pour voir quarts, revenus et nouveautés d’un coup d’œil.',
    },
  },
  {
    id: 'blog-blogary',
    date: '2026-06-16',
    title: {
      en: 'Blogary, our blog',
      es: 'Blogary, nuestro blog',
      fr: 'Blogary, notre blog',
    },
    description: {
      en: 'Guides on shifts, pay, taxes and the Working Holiday Visa — in 3 languages.',
      es: 'Guías sobre turnos, sueldos, impuestos y la Working Holiday Visa — en 3 idiomas.',
      fr: 'Guides sur les quarts, la paie, les impôts et le Working Holiday Visa — en 3 langues.',
    },
  },
  {
    id: 'whv-tracker',
    date: '2026-06-14',
    title: {
      en: '88-day visa tracker',
      es: 'Contador de 88 días',
      fr: 'Compteur des 88 jours',
    },
    description: {
      en: 'Automatically count your Working Holiday Visa days from the hours you log.',
      es: 'Contá automáticamente tus días de Working Holiday Visa según las horas registradas.',
      fr: 'Compte automatiquement tes jours de Working Holiday Visa selon les heures enregistrées.',
    },
  },
];

export const UPCOMING_UPDATES = [
  {
    id: 'visa-dossier',
    title: {
      en: 'Visa evidence PDF',
      es: 'PDF de evidencia para la visa',
      fr: 'PDF de preuves pour le visa',
    },
    description: {
      en: 'One document with every employer, ABN, postcode, dates, days counted and payslips.',
      es: 'Un documento con cada empleador, ABN, código postal, fechas, días contados y recibos.',
      fr: 'Un document avec chaque employeur, ABN, code postal, dates, jours comptés et fiches de paie.',
    },
  },
  {
    id: 'super-dasp',
    title: {
      en: 'Super and DASP',
      es: 'Super y DASP',
      fr: 'Super et DASP',
    },
    description: {
      en: 'How much super you’ve built up and what you could get back when you leave Australia.',
      es: 'Cuánto super acumulaste y cuánto podrías recuperar al irte de Australia.',
      fr: 'Combien de super tu as accumulé et ce que tu pourrais récupérer en quittant l’Australie.',
    },
  },
];

// Picks the localized value for the active language, falling back to English.
export const localizeUpdate = (field, lang) =>
  field?.[lang] || field?.en || '';
