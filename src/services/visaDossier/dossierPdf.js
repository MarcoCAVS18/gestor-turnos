// src/services/visaDossier/dossierPdf.js
// F-2: draws the visa record (buildVisaDossier) as an A4 PDF. Always in
// English: it's meant to go with a Home Affairs application, whatever the
// app language is. Built with the same kit as the Premium report.

import { createPdf } from '../pdf/pdfKit';
import { formatAbn } from '../../utils/abn';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// "6 Jul 2026" in the text, "06/07/2026" (Australian order) in the tables
const date = (iso) => (iso ? `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}` : '—');
const short = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '—');
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const weekday = (iso) => WEEKDAYS[new Date(`${iso}T12:00:00`).getDay()];
const num = (n, digits = 1) => new Intl.NumberFormat('en-AU', { maximumFractionDigits: digits }).format(n || 0);
const money = (n) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(n || 0);
// Home Affairs' own names for the specified work industries
const INDUSTRY = {
  plantAnimal: 'Plant and animal cultivation', construction: 'Construction', tourism: 'Tourism and hospitality',
  fishing: 'Fishing and pearling', treeFarming: 'Tree farming and felling', mining: 'Mining',
  bushfireRecovery: 'Bushfire recovery', disasterRecovery: 'Natural disaster recovery', covidHealth: 'Critical COVID-19 work',
};
const industry = (key) => INDUSTRY[key] || '—';
const CHECK = { yes: 'Counts', no: 'Does not count', unknown: 'Not checked' };

export const createVisaDossierPdf = (dossier, { holderName = '' } = {}) => {
  const pdf = createPdf({
    footer: (p, pages) => [`Specified work record${holderName ? ` · ${holderName}` : ''}`, `Page ${p} of ${pages}`],
  });
  const { heading, paragraph, table } = pdf;
  const note = (text) => pdf.note(text);

  const visaLabel = dossier.year === 2 ? 'Third Working Holiday visa' : 'Second Working Holiday visa';
  const subclassLabel = dossier.subclass ? `Subclass ${dossier.subclass}` : 'Subclass 417 / 462';

  pdf.title('Specified work record', `${visaLabel} · ${subclassLabel}`);
  pdf.details([
    ['Visa holder', holderName || '—'],
    ['Record for', `${visaLabel} (${dossier.year === 2 ? 'work done on the second visa' : 'work done on the first visa'})`],
    ['Period covered', `${date(dossier.firstDate)} to ${date(dossier.lastDate)}`],
    ['Days counted', `${num(dossier.totalDays)} of ${dossier.goal} days`],
    ['Generated', `${date(dossier.generatedAt)} with Orary (orary.app)`],
  ]);

  const totalHours = dossier.employers.reduce((s, e) => s + e.hours, 0);
  pdf.tiles([
    { label: 'Days counted', value: `${num(dossier.totalDays)} / ${dossier.goal}` },
    { label: 'Weeks with work', value: String(dossier.weeks.length) },
    { label: 'Employers', value: String(dossier.employers.length) },
    { label: 'Paid hours', value: num(totalHours) },
  ]);

  // ── Employers ────────────────────────────────────────────────────────────
  heading('Employers');
  table(
    [
      { label: 'Employer', width: 34 }, { label: 'ABN', width: 24 }, { label: 'Postcode', width: 15 },
      { label: 'Industry', width: 40 }, { label: 'First – last shift', width: 35 }, { label: 'Days', width: 10, align: 'right' },
      { label: 'Hours', width: 16, align: 'right' },
    ],
    dossier.employers.map((e) => [
      e.businessName || e.name, e.abn ? formatAbn(e.abn) : '—', e.postcode || '—', industry(e.industry),
      `${short(e.firstDate)} – ${short(e.lastDate)}`, String(e.daysWorked), num(e.hours, 2),
    ])
  );
  const checks = dossier.employers.map((e) => `${e.businessName || e.name}: ${e.check.map((c) => `${CHECK[c.result]} for ${c.subclass}`).join(', ')}`);
  note(`Specified work check (postcode and industry against the Home Affairs lists): ${checks.join('; ')}. Only work that passes this check is included in this record.`);

  // ── Weeks ────────────────────────────────────────────────────────────────
  heading('Week by week');
  table(
    [
      { label: 'Week (Mon–Sun)', width: 36 }, { label: 'Employer(s)', width: 58 }, { label: 'Days worked', width: 20, align: 'right' },
      { label: 'Paid hours', width: 20, align: 'right' }, { label: 'Visa days', width: 18, align: 'right' },
      { label: 'Running total', width: 22, align: 'right' },
    ],
    dossier.weeks.map((w) => [
      `${short(w.weekStart)} – ${short(w.weekEnd)}`, w.employers.join(', '), String(w.daysWorked),
      num(w.hours, 2), num(w.visaDays), num(w.runningTotal),
    ])
  );
  if (dossier.manualDays > 0) {
    note(`Plus ${num(dossier.manualDays)} days declared by the visa holder for work before they used Orary. Those days are not backed by the shift records above.`);
  }

  // ── Payslips ─────────────────────────────────────────────────────────────
  heading('Payslips for this period');
  if (dossier.payslips.length) {
    table(
      [
        { label: 'Employer on payslip', width: 64 }, { label: 'Pay period', width: 54 },
        { label: 'Hours', width: 26, align: 'right' }, { label: 'Gross', width: 30, align: 'right' },
      ],
      dossier.payslips.map((p) => [p.employer || '—', `${short(p.periodStart)} – ${short(p.periodEnd)}`, num(p.hours, 2), money(p.gross)])
    );
  } else {
    note('No payslips were uploaded to Orary for this period. Attach them to the application separately.');
  }

  // ── How the days are counted ─────────────────────────────────────────────
  heading('How the days are counted');
  paragraph('Following the Home Affairs guidance on specified work, each Monday–Sunday week is counted on its own. Each day worked counts as one normal work day at most, in proportion to the normal day set for the job (7.6 hours unless set otherwise). Normal days convert to calendar days at the rate of a full-time week for the role (5 days by default, so 7 ÷ 5 = 1.4 each, weekend included). A full-time week counts 7 days and no week counts more than 7. Only shifts already worked are counted, using paid hours (unpaid breaks deducted).');
  note('This record was prepared by the visa holder with Orary (orary.app) from their own shift records. It is not an official document and does not replace payslips, bank statements or a letter signed by each employer. Requirements can change: check immi.homeaffairs.gov.au.');

  // ── Shifts ───────────────────────────────────────────────────────────────
  // Last, because it's the long one: the detail behind the weeks above
  heading('Shift by shift');
  table(
    [
      { label: 'Date', width: 32 }, { label: 'Start', width: 16 }, { label: 'Finish', width: 28 },
      { label: 'Employer', width: 58 }, { label: 'Postcode', width: 18 }, { label: 'Paid hours', width: 22, align: 'right' },
    ],
    dossier.shifts.map((s) => [
      `${weekday(s.date)} ${short(s.date)}`, s.startTime || '—', s.endTime ? `${s.endTime}${s.endsNextDay ? ' (next day)' : ''}` : '—',
      s.employer, s.postcode || '—', num(s.hours, 2),
    ]),
    { totals: [`${dossier.shifts.length} ${dossier.shifts.length === 1 ? 'shift' : 'shifts'}`, '', '', '', '', num(totalHours, 2)] }
  );
  note('Paid hours leave out unpaid breaks, so they can be less than the time between start and finish. Visa days are worked out per week, not per shift: see Week by week.');

  return pdf.toBlob();
};
