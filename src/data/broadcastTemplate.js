// src/data/broadcastTemplate.js
// The notice /admin proposes to send to everyone, ready to edit. Limits and
// links are checked again by the function (functions/broadcasts.js).

export const BROADCAST_LIMITS = { title: 80, text: 200 };

// Page the notice opens → its label (admin.broadcast.links.<key>)
export const BROADCAST_LINKS = { feedback: '/about#feedback', calendar: '/calendar', premium: '/premium', none: '' };

export const BROADCAST_TEMPLATE = {
  en: {
    title: 'Thank you for using Orary',
    text: "We're very new at this and your help matters: tell us what you would improve. New tools are coming soon.",
  },
  es: {
    title: 'Muchas gracias por usar Orary',
    text: 'Somos muy nuevos en esto y tu ayuda importa: contanos qué mejorarías. Próximamente, nuevas herramientas.',
  },
  fr: {
    title: 'Merci beaucoup d’utiliser Orary',
    text: 'Nous débutons et votre aide compte : dites-nous ce que vous amélioreriez. De nouveaux outils arrivent bientôt.',
  },
};
