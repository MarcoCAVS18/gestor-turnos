// src/data/visas/index.js
// Registry of the visas Orary knows, one folder per country. How to add a
// country: README.md in this folder.

import australia from './au';

const COUNTRIES = [australia];

export const VISA_PROGRAMS = COUNTRIES.flatMap((c) => c.programs);

/** 'AU-417' → its rules, or null. */
export const getVisaProgram = (id) => VISA_PROGRAMS.find((p) => p.id === id) || null;

/** The programs of a country ('AU'), [] when there are none. */
export const getProgramsByCountry = (country) => VISA_PROGRAMS.filter((p) => p.country === country);

/** Notices of each country: { AU: (context) => notice[] }. See services/notices.js. */
export const VISA_NOTICES = Object.fromEntries(COUNTRIES.map((c) => [c.country, c.notices]));
