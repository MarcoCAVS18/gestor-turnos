// src/services/specifiedWork.js
// Does a job count as specified work for an Australian visa? Checks its
// postcode and industry against the tables in data/visas/au/postcodes.js.

import { ALL, STATE_RANGES, AREA_TABLES, INDUSTRY_AREAS } from '../data/visas/au/postcodes';
import { SUBCLASSES } from '../data/visas/au/programs';

const parseList = (list) =>
  list.split(/[,;]/).map((s) => s.trim()).filter(Boolean).map((part) => {
    const [from, to] = part.split(/\s+to\s+/).map((n) => parseInt(n, 10));
    return [from, Number.isFinite(to) ? to : from];
  });

const rangesFor = (table) =>
  Object.entries(table).flatMap(([state, list]) => parseList(list === ALL ? STATE_RANGES[state] : list));

const AREA_RANGES = Object.fromEntries(
  Object.entries(AREA_TABLES).map(([area, table]) => [area, rangesFor(table)])
);

/** Normalises user input to a 4-digit postcode number, or null. */
export const parsePostcode = (input) => {
  const s = String(input ?? '').trim();
  return /^\d{4}$/.test(s) ? parseInt(s, 10) : null;
};

/** Value to store for a typed postcode: the 4 digits as a string, or null. */
export const normalizePostcode = (input) => {
  const s = String(input ?? '').trim();
  return /^\d{4}$/.test(s) ? s : null;
};

/** Areas (remote, northern, regional, bushfire, disaster) a postcode is in. */
export const getPostcodeAreas = (postcode) => {
  const n = parsePostcode(postcode);
  if (n === null) return [];
  return Object.entries(AREA_RANGES)
    .filter(([, ranges]) => ranges.some(([from, to]) => n >= from && n <= to))
    .map(([area]) => area);
};

/**
 * Is work in this industry and postcode specified work for this subclass?
 * @returns {{ eligible: boolean|null, areas: string[] }} eligible is null when
 *   the input is incomplete (bad postcode, unknown industry or subclass).
 */
export const checkSpecifiedWork = ({ postcode, subclass, industry }) => {
  const allowed = INDUSTRY_AREAS[subclass]?.[industry];
  if (!allowed) return { eligible: null, areas: [] };
  if (allowed === 'anywhere') return { eligible: true, areas: [] };
  if (parsePostcode(postcode) === null) return { eligible: null, areas: [] };
  const areas = getPostcodeAreas(postcode).filter((a) => allowed.includes(a));
  return { eligible: areas.length > 0, areas };
};

/**
 * Specified work status of a job from its postcode and industry (F-3).
 * With a subclass: 'yes' | 'no' | 'unknown' (missing data). Without one the job
 * is checked for both 417 and 462: 'mixed' when it counts for only one.
 * @returns {'yes'|'no'|'unknown'|'mixed'}
 */
export const getSpecifiedWorkStatus = (work, subclass = null) => {
  const results = (subclass ? [subclass] : SUBCLASSES).map((sc) => checkSpecifiedWork({
    postcode: work?.australia88Postcode, subclass: sc, industry: work?.australia88Industry,
  }).eligible);
  if (results.some((r) => r === null)) return 'unknown';
  if (results.every((r) => r === true)) return 'yes';
  if (results.every((r) => r === false)) return 'no';
  return 'mixed';
};

/** A job whose days count for the visa: marked for the 88 and verified as specified work. */
export const isCountingVisaWork = (work, subclass = null) => work?.type === 'regular'
  && work.australia88Eligible === true && getSpecifiedWorkStatus(work, subclass) === 'yes';

/** The jobs whose days count for the visa (tracker, projection and record). */
export const getCountingVisaWorks = (works = [], subclass = null) => works.filter((w) => isCountingVisaWork(w, subclass));

/** Any marked job, archived ones too, that can't be checked yet (missing data or subclass)? */
export const hasUncheckedVisaWork = (works = [], subclass = null) => works.some((w) =>
  w.type === 'regular' && w.australia88Eligible === true && ['unknown', 'mixed'].includes(getSpecifiedWorkStatus(w, subclass)));

/**
 * Marked jobs whose days don't count (F-3): they fail the check, can't be
 * checked yet, or (without a subclass) count for only one of 417 and 462.
 * @returns {{ notCounting: object[], missingData: object[], needsSubclass: object[] }}
 */
export const getSpecifiedWorkIssues = (works = [], subclass = null) => {
  const notCounting = [];
  const missingData = [];
  const needsSubclass = [];
  works
    .filter((w) => w.type === 'regular' && w.australia88Eligible === true && w.active !== false)
    .forEach((work) => {
      const status = getSpecifiedWorkStatus(work, subclass);
      if (status === 'unknown') missingData.push(work);
      else if (status === 'no') notCounting.push(work);
      else if (status === 'mixed') needsSubclass.push(work);
    });
  return { notCounting, missingData, needsSubclass };
};
