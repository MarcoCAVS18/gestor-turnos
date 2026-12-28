// src/services/mileageDeduction.js
// Estimated tax deduction for the kilometres of delivery shifts, by the flat
// rates in constants/mileageRates.js.
//
// The rate depends on the date and the vehicle, and caps and tiers count from
// the start of the tax year. So a period's figure needs every shift of that
// tax year: the kilometres driven before the period use up the cap first.
// The app doesn't tell one car from another, so all of them share one cap.

import { MILEAGE_RATES, ACTUAL_COST_COUNTRIES } from '../constants/mileageRates';
import { DELIVERY_VEHICLES } from '../constants/delivery';

const COUNTRY_ALIASES = { UK: 'GB' };

const vehicleId = (vehicle) => DELIVERY_VEHICLES.find((v) => v.id === vehicle || v.name === vehicle)?.id || '';
const shiftDate = (shift) => shift.startDate || shift.date || '';

/** Tax year a date falls in, named by the calendar year it starts in. */
export const taxYearOf = (date, yearStart) => {
  const year = Number(date.slice(0, 4));
  return date.slice(5) >= yearStart ? year : year - 1;
};

/** Rate period in force on a date (the oldest one for dates before the table). */
const tiersOn = (periods, date) => ([...periods].reverse().find((p) => p.from <= date) || periods[0]).tiers;

/** Amount for `distance`, when `before` was already driven that tax year. */
const amountFor = (tiers, before, distance) => {
  let amount = 0;
  let covered = 0;
  let from = 0;
  for (const { rate, upTo = Infinity } of tiers) {
    const inTier = Math.max(0, Math.min(before + distance, upTo) - Math.max(before, from));
    amount += inTier * rate;
    covered += inTier;
    from = upTo;
  }
  return { amount, covered };
};

/**
 * @param {Object[]} shifts   every delivery shift, not only the period's
 * @param {Object[]} works    delivery jobs, for shifts with no vehicle of their own
 * @param {string} country    ISO code
 * @param {{start: string, end: string}} range  period to report (YYYY-MM-DD)
 * @returns {null | {
 *   amount: number, authority: string|null,
 *   ratedKm: number,       kilometres the amount covers
 *   overCapKm: number,     past the yearly cap, worth nothing at the flat rate
 *   capKm: number|null,
 *   actualCostKm: number,  no flat rate for that vehicle or country
 * }} null when the country isn't covered or the period has no kilometres
 */
export const calculateMileageDeduction = ({ shifts = [], works = [], country, range }) => {
  const code = COUNTRY_ALIASES[country?.toUpperCase()] || country?.toUpperCase();
  const rules = MILEAGE_RATES[code];
  if (!rules && !ACTUAL_COST_COUNTRIES.includes(code)) return null;

  const result = { amount: 0, authority: rules?.authority || null, ratedKm: 0, overCapKm: 0, capKm: null, actualCostKm: 0 };
  const driven = {}; // `${tax year}:${vehicle}` → distance so far, in the country's unit

  const inOrder = shifts
    .filter((s) => Number(s.kilometers) > 0 && shiftDate(s) && shiftDate(s) <= range.end)
    .sort((a, b) => shiftDate(a).localeCompare(shiftDate(b)));

  for (const shift of inOrder) {
    const date = shiftDate(shift);
    const inRange = date >= range.start;
    const km = Number(shift.kilometers);
    const vehicle = vehicleId(shift.vehicle) || vehicleId(works.find((w) => w.id === shift.workId)?.vehicle);
    const periods = rules?.vehicles[vehicle];

    if (!periods) {
      // Walking costs nothing to run; a job with no vehicle can't be placed
      if (inRange && vehicle && vehicle !== 'on_foot') result.actualCostKm += km;
      continue;
    }

    const key = `${taxYearOf(date, rules.yearStart)}:${vehicle}`;
    const before = driven[key] || 0;
    const distance = km / rules.unitKm;
    driven[key] = before + distance;
    if (!inRange) continue;

    const tiers = tiersOn(periods, date);
    const { amount, covered } = amountFor(tiers, before, distance);
    const cap = tiers[tiers.length - 1].upTo;
    result.amount += amount;
    result.ratedKm += covered * rules.unitKm;
    result.overCapKm += (distance - covered) * rules.unitKm;
    if (cap) result.capKm = cap * rules.unitKm;
  }

  return result.ratedKm + result.overCapKm + result.actualCostKm > 0 ? result : null;
};
