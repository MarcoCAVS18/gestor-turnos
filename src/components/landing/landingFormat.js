// src/components/landing/landingFormat.js
// Number and date formatting for the landing examples, in the page language.

// pink-600: 4.6:1 contrast with white (WCAG AA), same as the hero buttons
export const PINK = '#db2777';

export const money = (lang, value) =>
  `$${new Intl.NumberFormat(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`;

export const dayMonth = (lang, date) =>
  new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long' }).format(date);

export const hours = (lang, value) => `${new Intl.NumberFormat(lang).format(value)}h`;
