// src/utils/guessCountry.js
// Best guess of the user's country without asking for location permission:
// first the device time zone (where the user is), then the region of the
// browser languages (es-AR → AR). Only codes accepted by `isSupported` are
// returned, so the result can go straight into the holidays country select.

// Time zones that don't start with a country-specific prefix, or whose
// prefix is shared by many countries (Europe/*, America/*...).
const TIME_ZONE_COUNTRIES = {
  'Pacific/Auckland': 'NZ', 'Pacific/Chatham': 'NZ',
  'Europe/London': 'GB', 'Europe/Dublin': 'IE', 'Europe/Madrid': 'ES', 'Atlantic/Canary': 'ES',
  'Europe/Paris': 'FR', 'Europe/Berlin': 'DE', 'Europe/Rome': 'IT', 'Europe/Lisbon': 'PT',
  'Europe/Amsterdam': 'NL', 'Europe/Brussels': 'BE', 'Europe/Zurich': 'CH', 'Europe/Vienna': 'AT',
  'Europe/Stockholm': 'SE', 'Europe/Oslo': 'NO', 'Europe/Copenhagen': 'DK', 'Europe/Helsinki': 'FI',
  'Europe/Warsaw': 'PL', 'Europe/Prague': 'CZ', 'Europe/Athens': 'GR', 'Europe/Budapest': 'HU',
  'America/Argentina/Buenos_Aires': 'AR', 'America/Buenos_Aires': 'AR', 'America/Cordoba': 'AR',
  'America/Montevideo': 'UY', 'America/Santiago': 'CL', 'America/Bogota': 'CO', 'America/Lima': 'PE',
  'America/Mexico_City': 'MX', 'America/Sao_Paulo': 'BR', 'America/Caracas': 'VE', 'America/Asuncion': 'PY',
  'America/La_Paz': 'BO', 'America/Guayaquil': 'EC', 'America/Toronto': 'CA', 'America/Vancouver': 'CA',
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US',
  'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR', 'Asia/Singapore': 'SG', 'Asia/Hong_Kong': 'HK',
  'Asia/Kolkata': 'IN', 'Asia/Manila': 'PH', 'Asia/Bangkok': 'TH', 'Asia/Dubai': 'AE',
};

const countryFromTimeZone = (timeZone) => {
  if (!timeZone) return null;
  if (TIME_ZONE_COUNTRIES[timeZone]) return TIME_ZONE_COUNTRIES[timeZone];
  if (timeZone.startsWith('Australia/')) return 'AU';
  if (timeZone.startsWith('America/Argentina/')) return 'AR';
  return null;
};

const countryFromLanguage = (tag) => {
  const match = /^[a-z]{2,3}[-_]([A-Z]{2})\b/i.exec(tag || '');
  return match ? match[1].toUpperCase() : null;
};

/**
 * @param {object} options
 * @param {string} [options.timeZone] - IANA zone, e.g. 'Australia/Sydney'
 * @param {string[]} [options.languages] - e.g. navigator.languages
 * @param {(code: string) => boolean} [options.isSupported]
 * @returns {string|null} ISO country code or null
 */
export const guessCountry = ({ timeZone, languages = [], isSupported = () => true } = {}) => {
  const candidates = [countryFromTimeZone(timeZone), ...languages.map(countryFromLanguage)];
  return candidates.find((code) => code && isSupported(code)) || null;
};

/**
 * guessCountry() with the values of the current device.
 * timeZoneOnly: ignore the languages. The time zone says where the phone is,
 * so it is safe to save without asking; a language (es-AR in Sydney) is not.
 */
export const guessDeviceCountry = (isSupported, { timeZoneOnly = false } = {}) => {
  let timeZone;
  try { timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { /* old engines */ }
  const languages = timeZoneOnly || typeof navigator === 'undefined'
    ? []
    : (navigator.languages?.length ? navigator.languages : [navigator.language]);
  return guessCountry({ timeZone, languages, isSupported });
};
