// src/components/settings/visaSettings.js
// Visa settings rows by country. Orary works in any country; the countries
// listed here also have a visa tracker, whose rows appear in the Location group
// of Settings. A new visa = its rows component + one line here.

import Australia88Section from './Australia88Section';

const VISA_SETTINGS = {
  AU: Australia88Section, // Working Holiday 417/462: specified-work days
};

/** Rows component for the country's visa, or null when it has none. */
export const getVisaSettings = (countryCode) => VISA_SETTINGS[countryCode] || null;
