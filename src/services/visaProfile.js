// src/services/visaProfile.js
// Which visa the user has, worked out from the settings saved today.

import { getProgramsByCountry } from '../data/visas';

/** The Australian visa tools (tracker, job fields) are for users located there. */
export const isAustralianVisaCountry = (country) => country === 'AU';

/**
 * @param {{ holidayCountry: string|null, australia88Subclass: string|null, australia88VisaYear: number }} settings
 * @returns {{ programId: string|null, country: string|null, stage: number|null }}
 *   programId is null until the user picks the visa; stage: 1 = first visa,
 *   2 = second. All null in a country without visa programs.
 */
export const getVisaProfile = ({ holidayCountry, australia88Subclass, australia88VisaYear } = {}) => {
  const programs = getProgramsByCountry(holidayCountry);
  if (!programs.length) return { programId: null, country: null, stage: null };
  return {
    programId: programs.find((p) => p.subclass === australia88Subclass)?.id || null,
    country: holidayCountry,
    stage: australia88VisaYear === 2 ? 2 : 1,
  };
};
