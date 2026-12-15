// src/components/settings/visaSettings.js
// Visa settings by country. Orary works in any country; the countries listed
// here also have a visa tracker, whose rows get their own card in Settings.
// A new visa = its rows component + one entry here.

import Australia88Section from './Australia88Section';

const VISA_SETTINGS = {
  // Working Holiday 417/462: specified-work days
  AU: { Rows: Australia88Section, titleKey: 'australia88.visaTitle', summaryKey: 'settings.groups.visa.summaryAU' },
};

/** { Rows, titleKey, summaryKey } for the country's visa, or null when it has none. */
export const getVisaSettings = (countryCode) => VISA_SETTINGS[countryCode] || null;
