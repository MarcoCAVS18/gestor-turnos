// src/services/payslipRates.js
// The hourly rates a payslip shows, in Orary's rate slots (day, afternoon,
// night, saturday, sunday, holidays). A job made from a payslip starts with
// them, and an existing job is offered them when they differ (the user
// decides). Each rate keeps the line that justifies it.
//
// Payslips show penalties two ways, both handled:
//   - extra on top of ordinary hours: "Casual Loading (25%) 60 × 6.5275",
//     "Sat Penalty (50%) 10 × 13.055", "Late Work Penalty 12.5 × 2.32"
//   - a full rate of its own: "Saturday 8 × 38.78", "Public Holiday 7.6 × 58.16"

const round2 = (n) => Math.round(n * 100) / 100;
const near = (a, b, tolerance = 0.5) => Math.abs(a - b) <= tolerance;

const CASUAL_RE = /casual\s*load/i;
const SAT_RE = /\bsat(urday)?\b|s[aá]bado|samedi/i;
const SUN_RE = /\bsun(day)?\b|domingo|dimanche/i;
const HOLIDAY_RE = /public\s*hol|\bph\b|feriado|f[ée]ri[ée]/i;
const NIGHT_RE = /late|night|evening|nocturn|nuit|shift\s*pen/i;
const OVERTIME_RE = /overtime|\bo\/?t\b|double\s*time|time\s*and\s*a\s*half/i;

const SLOTS = ['day', 'afternoon', 'night', 'saturday', 'sunday', 'holidays'];

// Share of the base rate a penalty row adds: from "(25%)" in its text, else
// from its rate when that rate is clearly a fraction of the base.
const shareOf = (row, base) => {
  const pct = String(row.description).match(/(\d+(?:\.\d+)?)\s*%/);
  if (pct) return Number(pct[1]) / 100;
  const share = Number(row.rate) / base;
  return share > 0.05 && share <= 2 ? share : null;
};

/**
 * @param {object} payslip - { earnings?: Array<{ description, rate, hours, amount, kind }> }
 * @returns {null | {
 *   base: number,
 *   rates: { day, afternoon, night, saturday, sunday, holidays },
 *   sources: { [slot]: string[] },   // payslip lines behind each slot
 *   hours: { saturday: number, sunday: number, night: number },
 * }} null when the payslip has no ordinary row to start from.
 */
export function getPayslipRates(payslip) {
  const rows = Array.isArray(payslip?.earnings) ? payslip.earnings : [];
  const worked = rows.filter((r) => r.kind === 'worked' && Number(r.rate) >= 5 && Number(r.hours) > 0);
  const ordinary = worked
    .filter((r) => !SAT_RE.test(r.description) && !SUN_RE.test(r.description)
      && !HOLIDAY_RE.test(r.description) && !OVERTIME_RE.test(r.description))
    .sort((a, b) => b.hours - a.hours)[0];
  if (!ordinary) return null;

  const base = Number(ordinary.rate);
  const penalties = rows.filter((r) => r.kind === 'penalty' || r.kind === 'worked');
  const find = (re) => penalties.find((r) => r !== ordinary && re.test(r.description) && !OVERTIME_RE.test(r.description));

  const casual = penalties.find((r) => CASUAL_RE.test(r.description));
  const sat = find(SAT_RE);
  const sun = find(SUN_RE);
  const holiday = find(HOLIDAY_RE);
  const night = penalties.find((r) => r !== ordinary && NIGHT_RE.test(r.description) && !CASUAL_RE.test(r.description));

  const casualShare = casual ? shareOf(casual, base) || 0 : 0;
  const satHours = Number(sat?.hours) || 0;
  const sunHours = Number(sun?.hours) || 0;
  // Casual loading on weekends too? Only if its hours include them: here 60 h
  // of loading = 80 ordinary − 10 Saturday − 10 Sunday, so weekends don't get it.
  const loadingOnWeekend = casual
    ? !near(Number(casual.hours) || 0, (Number(ordinary.hours) || 0) - satHours - sunHours)
    : false;

  const day = base * (1 + casualShare);
  const sources = Object.fromEntries(SLOTS.map((s) => [s, [ordinary.description]]));
  if (casual) ['day', 'afternoon', 'night'].forEach((s) => sources[s].push(casual.description));

  // A weekend / holiday row: extra on top (kind 'penalty') or its own full rate
  const rateFor = (row) => {
    if (!row) return day;
    if (row.kind === 'worked') return Number(row.rate);
    const share = shareOf(row, base);
    const extra = share !== null ? base * share : Number(row.rate);
    return base + extra + (loadingOnWeekend ? base * casualShare : 0);
  };
  if (sat) sources.saturday.push(sat.description);
  if (sun) sources.sunday.push(sun.description);
  if (holiday) sources.holidays.push(holiday.description);

  // Night: flat $/h ("Late Work Penalty 12.5 × 2.32") or a share ("Night 15%")
  let nightRate = day;
  if (night) {
    const pct = String(night.description).match(/(\d+(?:\.\d+)?)\s*%/);
    nightRate = night.kind === 'worked' ? Number(night.rate)
      : day + (pct ? base * (Number(pct[1]) / 100) : Number(night.rate));
    sources.night.push(night.description);
  }

  return {
    base: round2(base),
    rates: {
      day: round2(day),
      afternoon: round2(day),
      night: round2(nightRate),
      saturday: round2(rateFor(sat)),
      sunday: round2(rateFor(sun)),
      holidays: round2(holiday ? rateFor(holiday) : day),
    },
    sources,
    hours: { saturday: satHours, sunday: sunHours, night: Number(night?.hours) || 0 },
  };
}

/**
 * Slots where a job's rates differ from what the payslip shows. Only slots
 * the payslip has evidence for (a line beyond the ordinary one) are offered,
 * so a payslip without Sunday work never touches the Sunday rate.
 * @returns {Array<{ slot: string, current: number, suggested: number }>}
 */
export function getRateChanges(work, payslipRates) {
  if (!work) return [];
  return getOfferedRates(payslipRates)
    .map(({ slot, suggested }) => ({
      slot,
      current: round2(Number(work.rates?.[slot] ?? work.baseRate) || 0),
      suggested,
    }))
    .filter((c) => Math.abs(c.current - c.suggested) > 0.01);
}

/**
 * The rates worth showing for a job made from the payslip: the day rate and
 * every slot the payslip has a line for.
 * @returns {Array<{ slot: string, suggested: number }>}
 */
export function getOfferedRates(payslipRates) {
  if (!payslipRates) return [];
  return SLOTS
    .filter((slot) => payslipRates.sources[slot].length > 1 || slot === 'day')
    .map((slot) => ({ slot, suggested: payslipRates.rates[slot] }));
}

/**
 * Rates for a new job. With the payslip's rates accepted, every slot it
 * derived; otherwise the ordinary rate everywhere (the old behaviour).
 */
export function newJobRates(payslipRates, useDerived) {
  if (!payslipRates) return {};
  const rates = useDerived
    ? { ...payslipRates.rates }
    : Object.fromEntries(SLOTS.map((s) => [s, payslipRates.base]));
  return { baseRate: rates.day, rates };
}

/** The job fields to save when the user accepts the payslip's rates. */
export function applyRateChanges(work, changes) {
  const rates = { ...(work.rates || {}) };
  changes.forEach((c) => { rates[c.slot] = c.suggested; });
  return { ...work, rates };
}
