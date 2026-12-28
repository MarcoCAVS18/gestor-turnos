// src/data/notices/index.js
// Notices for everyone, and by country (settings.holidayCountry): those are in
// each country's folder, src/data/visas/<country>/notices.js.

import { VISA_NOTICES } from '../visas';
import appNotices from './app';
import liveNotices from './live';

export const GENERAL_NOTICES = [liveNotices, appNotices];

export const NOTICES_BY_COUNTRY = VISA_NOTICES;
