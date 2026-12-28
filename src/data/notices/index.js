// src/data/notices/index.js
// Notices for everyone, and by country (settings.holidayCountry). A new country is a new file
// here, exporting (context) => notice[].

import auNotices from './au';
import appNotices from './app';
import liveNotices from './live';

export const GENERAL_NOTICES = [liveNotices, appNotices];

export const NOTICES_BY_COUNTRY = {
  AU: auNotices,
};
