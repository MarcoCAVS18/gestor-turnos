// src/services/payCheck/payCheckPdf.js
// F-10: the pay check of one payslip as a short A4 PDF the worker can take to
// the employer or the workplace agency. Always in English, like the visa
// record: payslips are read for AU, NZ, GB and IE, all English-speaking.

import { createPdf } from '../pdf/pdfKit';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const date = (iso) => (iso ? `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}` : '—');
const short = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '—');
const hours = (h) => `${Math.round((Number(h) || 0) * 100) / 100} h`;

// Who can help with unpaid wages, per payslip country
const AGENCY = {
  AU: 'In Australia, the Fair Work Ombudsman can help: fairwork.gov.au or 13 13 94.',
  NZ: 'In New Zealand, Employment New Zealand can help: employment.govt.nz or 0800 20 90 20.',
  GB: 'In the UK, Acas can help: acas.org.uk or 0300 123 1100.',
  IE: 'In Ireland, the Workplace Relations Commission can help: workplacerelations.ie.',
};
const KIND = { leave: 'Leave', other: 'Allowance or other' };

/**
 * @param {object} check - getPayslipPayCheck result (status 'under' or 'over')
 * @param {object} payslip - { periodStart, periodEnd, employer?, gross, tax }
 * @param {object} options - { holderName?, country?, currencyCode, today }
 * @returns {Blob}
 */
export const createPayCheckPdf = (check, payslip, { holderName = '', country = null, currencyCode = 'AUD', today }) => {
  const money = (n) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: currencyCode }).format(n || 0);
  const pdf = createPdf({
    footer: (p, pages) => [`Pay check${holderName ? ` · ${holderName}` : ''}`, `Page ${p} of ${pages}`],
  });
  const period = `${date(payslip.periodStart)} to ${date(payslip.periodEnd)}`;
  const under = check.difference < 0;

  pdf.title('Pay check', period);
  pdf.details([
    ['Worker', holderName || '—'],
    ['Employer', payslip.employer || '—'],
    ['Pay period', period],
    ['Generated', `${date(today)} with Orary (orary.app)`],
  ]);

  pdf.tiles([
    { label: 'Paid for work', value: money(check.paid.amount), note: hours(check.paid.hours) },
    { label: 'Shifts logged', value: money(check.expected.amount), note: hours(check.expected.hours) },
    { label: under ? 'Paid less' : 'Paid more', value: money(Math.abs(check.difference)) },
  ], 3);

  pdf.paragraph(under
    ? `The pay for work on this payslip is ${money(Math.abs(check.difference))} less than the pay worked out from the shifts logged for the same period.`
    : `The pay for work on this payslip is ${money(Math.abs(check.difference))} more than the pay worked out from the shifts logged for the same period.`);

  pdf.heading('Shifts logged');
  pdf.table(
    [
      { label: 'Date', width: 22 }, { label: 'Times', width: 40 },
      { label: 'Hours', width: 16, align: 'right' }, { label: 'Expected pay', width: 22, align: 'right' },
    ],
    check.days.map((d) => [
      short(d.date),
      d.shifts.map((s) => `${s.startTime || '—'}–${s.endTime || '—'}`).join(', '),
      hours(d.hours),
      money(d.amount),
    ]),
    { totals: ['Total', '', hours(check.expected.hours), money(check.expected.amount)] }
  );

  if (check.others.rows.length > 0 || check.others.unread > 0) {
    pdf.heading('Also on the payslip, not compared');
    pdf.table(
      [{ label: 'Item', width: 50 }, { label: 'Type', width: 30 }, { label: 'Amount', width: 20, align: 'right' }],
      [
        ...check.others.rows.map((r) => [r.description, KIND[r.kind] || 'Other', money(r.amount)]),
        ...(check.others.unread > 0 ? [['Other items', 'Other', money(check.others.unread)]] : []),
      ]
    );
  }

  pdf.heading('How this was worked out');
  pdf.note('"Paid for work" adds the ordinary, penalty and overtime lines of the payslip. Leave and allowances are listed apart and not compared.');
  pdf.note('"Shifts logged" is the pay Orary works out from the shift times, rates and penalty rates the worker entered. It is a record to check pay with the employer, not legal advice.');
  if (AGENCY[country]) pdf.note(AGENCY[country]);

  return pdf.toBlob();
};
