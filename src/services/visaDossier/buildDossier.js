// src/services/visaDossier/buildDossier.js
// F-2: the data of the visa record PDF, from the user's own shifts. One visa
// year at a time (year 1 → second visa, year 2 → third), counted with the
// same rules as the tracker (calculateTotalVisaDays). Only jobs verified as
// specified work (postcode + industry for the subclass) go in: delivery, jobs
// not marked for the 88 and jobs that fail or can't be checked are left out,
// and the card says which. Pure: no Firebase.

import { calculateTotalVisaDays, roundVisaDays, getMondayOfWeek } from '../australia88Service';
import { SUBCLASSES } from '../../data/visas/au/programs';
import { checkSpecifiedWork, getSpecifiedWorkStatus, isCountingVisaWork } from '../specifiedWork';
import { isShiftCompleted, shiftCrossesMidnight } from '../../utils/shiftUtils';
import { toLocalDateKey } from '../../utils/time';
import { matchPayslipWork } from '../../utils/payslipMatch';

const shiftDate = (s) => s.startDate || s.date;

/** Specified work check of a job: 'yes' | 'no' | 'unknown' for each subclass to show. */
const checkWork = (work, subclass) => (subclass ? [subclass] : SUBCLASSES).map((sc) => {
  const { eligible } = checkSpecifiedWork({ postcode: work.australia88Postcode, subclass: sc, industry: work.australia88Industry });
  return { subclass: sc, result: eligible === null ? 'unknown' : eligible ? 'yes' : 'no' };
});

/**
 * @param {object} p
 * @param {object[]} p.shifts, p.works, p.payslips
 * @param {1|2} p.year              visa year the record is for
 * @param {string|null} p.year2StartDate  cutover (YYYY-MM-DD) when year 2 was declared
 * @param {number} p.goal           days needed (88/120 for year 1, 179 for year 2)
 * @param {number} [p.manualDays]   days declared by the user (before Orary)
 * @param {string|null} [p.subclass] '417' | '462' | null
 * @param {(shift) => number} p.getShiftHours  paid hours of a shift
 * @param {Date} [p.now]
 */
export const buildVisaDossier = ({
  shifts = [], works = [], payslips = [], year = 1, year2StartDate = null, goal,
  manualDays = 0, subclass = null, getShiftHours, now = new Date(),
}) => {
  const inYear = (date) => {
    if (!date) return false;
    if (!year2StartDate) return year === 1;
    return year === 1 ? date < year2StartDate : date >= year2StartDate;
  };
  const yearShifts = shifts.filter((s) => s.type === 'regular' && inYear(shiftDate(s)) && isShiftCompleted(s, now));

  // Jobs marked for the 88 days, split by the specified work check
  const visaWorks = works.filter((w) => w.type === 'regular' && w.australia88Eligible === true);
  const status = new Map(visaWorks.map((w) => [w.id, getSpecifiedWorkStatus(w, subclass)]));
  const eligible = new Map(visaWorks.filter((w) => isCountingVisaWork(w, subclass)).map((w) => [w.id, w]));
  const { totalDays: appDays, weeklyBreakdown } = calculateTotalVisaDays(yearShifts, [...eligible.values()], now, getShiftHours);

  const counted = yearShifts
    .filter((s) => eligible.has(s.workId))
    .sort((a, b) => shiftDate(a).localeCompare(shiftDate(b)) || (a.startTime || '').localeCompare(b.startTime || ''));
  // Marked jobs with shifts this year that stay out of the record
  const leftOut = (codes) => visaWorks
    .filter((w) => codes.includes(status.get(w.id)) && yearShifts.some((s) => s.workId === w.id))
    .map((w) => w.name);

  // Employers: one row per job with counted shifts
  const byWork = new Map();
  counted.forEach((s) => {
    const row = byWork.get(s.workId) || { shifts: 0, dates: new Set(), hours: 0, first: shiftDate(s), last: shiftDate(s) };
    row.shifts += 1;
    row.dates.add(shiftDate(s));
    row.hours += getShiftHours(s) || 0;
    row.last = shiftDate(s);
    byWork.set(s.workId, row);
  });
  const employers = [...byWork].map(([workId, row]) => {
    const work = eligible.get(workId);
    return {
      workId,
      name: work.name,
      businessName: work.australia88BusinessName || null,
      abn: work.australia88Abn || null,
      postcode: work.australia88Postcode || null,
      industry: work.australia88Industry || null,
      check: checkWork(work, subclass),
      firstDate: row.first,
      lastDate: row.last,
      shifts: row.shifts,
      daysWorked: row.dates.size,
      hours: Math.round(row.hours * 100) / 100,
    };
  });
  // The same name everywhere in the record: the legal one when there is one
  const nameOf = new Map(employers.map((e) => [e.workId, e.businessName || e.name]));

  // Weeks: the tracker's breakdown plus who you worked for and a running total
  const worksByWeek = new Map();
  counted.forEach((s) => {
    const key = toLocalDateKey(getMondayOfWeek(new Date(`${shiftDate(s)}T12:00:00`)));
    if (!worksByWeek.has(key)) worksByWeek.set(key, new Set());
    worksByWeek.get(key).add(s.workId);
  });
  let running = 0;
  const weeks = weeklyBreakdown.map((w) => {
    running = roundVisaDays(running + w.visaDays);
    return {
      weekStart: w.weekKey,
      weekEnd: toLocalDateKey(w.weekEnd),
      employers: [...(worksByWeek.get(w.weekKey) || [])].map((id) => nameOf.get(id)).filter(Boolean),
      daysWorked: w.daysWorked,
      hours: Math.round(w.hours * 100) / 100,
      visaDays: w.visaDays,
      fullTime: Boolean(w.isFullTime),
      runningTotal: running,
    };
  });

  // Every counted shift, as it was logged
  const shiftRows = counted.map((s) => ({
    date: shiftDate(s),
    startTime: s.startTime || null,
    endTime: s.endTime || null,
    endsNextDay: shiftCrossesMidnight(s),
    employer: nameOf.get(s.workId),
    postcode: eligible.get(s.workId).australia88Postcode || null,
    hours: Math.round((getShiftHours(s) || 0) * 100) / 100,
  }));

  const firstDate = counted[0] ? shiftDate(counted[0]) : null;
  const lastDate = counted.length ? shiftDate(counted[counted.length - 1]) : null;

  // Payslips whose period overlaps the record, matched to a job by employer
  // name or, without one, by the only job worked in the pay period
  const employerWorks = employers.map((e) => eligible.get(e.workId));
  const recordPayslips = firstDate ? payslips
    .filter((p) => p.periodStart && p.periodEnd && p.periodEnd >= firstDate && p.periodStart <= lastDate)
    .map((p) => ({
      employer: p.employer || '',
      workId: matchPayslipWork(p, employerWorks, counted),
      periodStart: p.periodStart,
      periodEnd: p.periodEnd,
      hours: Number(p.hours) || 0,
      gross: Number(p.gross) || 0,
    }))
    .sort((a, b) => a.periodStart.localeCompare(b.periodStart)) : [];

  const withPayslip = new Set(recordPayslips.map((p) => p.workId).filter(Boolean));
  const warnings = [];
  const missing = (pick) => employers.filter(pick).map((e) => e.name);
  const add = (code, list) => { if (list.length) warnings.push({ code, employers: list }); };
  add('notCounting', leftOut(['no']));
  add('missingLocation', leftOut(['unknown']));
  add('noSubclass', leftOut(['mixed']));
  add('missingAbn', missing((e) => !e.abn));
  add('noPayslip', missing((e) => !withPayslip.has(e.workId)));
  if (manualDays > 0) warnings.push({ code: 'manualDays', days: manualDays });

  return {
    year,
    goal,
    subclass,
    appDays,
    manualDays,
    totalDays: roundVisaDays(appDays + manualDays),
    firstDate,
    lastDate,
    employers,
    weeks,
    shifts: shiftRows,
    payslips: recordPayslips,
    warnings,
    generatedAt: toLocalDateKey(now),
  };
};
