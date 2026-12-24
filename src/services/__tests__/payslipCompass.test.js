// src/services/__tests__/payslipCompass.test.js
// A real Compass Group fortnightly payslip (personal data replaced), fed as
// the raw items pdfjs returns. Label / value pairs share rows ("Employee
// Name: … Employer: … Pty Ltd"), penalties are their own section, and several
// amounts come split in fragments ("391.6" + "5", "2,4" + "24" + "." + "38").

import { groupRows, extractFields } from '../payslipParser';
import { getPayslipBaseRate } from '../payslipPayCheck';
import { workNameFromEmployer } from '../../utils/payslipMatch';

const ITEMS = [
  ["Ana Maria SAMPLE (000001)", 52, 788, 151.7],
  ["1 Example Court", 52, 775, 80],
  ["TOWN QLD 4000", 52, 761, 86.7],
  ["Employee Name:", 52, 709, 64.5],
  ["Ana Maria SAMPLE", 179, 709, 87.1],
  ["Employer:", 331, 709, 39.1],
  ["Compass Group Remote Hospitality Services Pty Ltd", 398, 709, 187.6],
  ["Employee Code:", 52, 698, 62.7],
  ["000001", 179, 698, 26.7],
  ["ABN:", 331, 698, 20],
  ["98/113/561/363", 398, 698, 55.6],
  ["Job Title:", 52, 686, 35.6],
  ["Attendant - Utility", 179, 686, 60.9],
  ["Site:", 331, 686, 17.3],
  ["ESS QLD Relief Team", 398, 686, 80],
  ["Base Rate of Pay:", 52, 675, 67.6],
  ["$26.1100", 179, 675, 33.4],
  ["Pay Period:", 331, 675, 44],
  ["15/09/2025 - 28/09/2025", 398, 675, 87.2],
  ["Agreement Classification:", 52, 664, 98.7],
  ["Cas Level 2", 179, 664, 42.2],
  ["Payment Date:", 331, 664, 55.6],
  ["01/10/2025", 398, 664, 40],
  ["Award / Agreement:", 52, 653, 75.6],
  ["Compass Group (ESS Remote - QLD & NT) EA 2021", 179, 653, 189],
  ["Payments for Hours Worked and Leave", 52, 640, 148.9],
  ["Qty", 384, 639, 13.3],
  ["Rate", 450, 639, 17.3],
  ["Amount", 502, 639, 30.2],
  ["Ordinary Time - Casual", 52, 628, 82.7],
  ["80", 378, 628, 8.9],
  [".00", 386.9, 628, 11.1],
  ["26.1100", 439, 628, 28.9],
  ["2088.80", 506, 628, 28.9],
  ["Total Units:", 299, 532, 44],
  ["80", 389, 532, 8.9],
  ["Penalties", 52, 519, 35.1],
  ["Qty", 384, 519, 13.3],
  ["Rate", 450, 519, 17.3],
  ["Amount", 502, 519, 30.2],
  ["Casual Loading (25%)", 52, 509, 79.1],
  ["60", 389, 509, 8.9],
  ["6.5275", 444, 509, 24.5],
  ["391.6", 509.9, 509, 20],
  ["5", 529.9, 509, 4.4],
  ["Casual Late Work Penalty", 52, 499, 92.5],
  ["12.5", 382, 499, 15.6],
  ["2.32", 453, 499, 15.6],
  ["29", 525.3, 499, 8.9],
  ["Casual Sat Penalty (50%)", 52, 489, 91.6],
  ["10", 389, 489, 8.9],
  ["13.055", 444, 489, 24.5],
  ["130.55", 510, 489, 24.5],
  ["Casual Sun Penalty (75%)", 52, 479, 93.8],
  ["10", 389, 479, 8.9],
  ["19.5825", 439, 479, 28.9],
  ["195.82", 510, 479, 24.5],
  ["Allowances", 52, 388, 44],
  ["Qty", 384, 388, 13.3],
  ["Rate", 450, 388, 17.3],
  ["Amount", 502, 388, 30.2],
  ["Casual Laundry Allowance", 52, 378, 94.7],
  ["8", 393, 378, 4.4],
  ["2.07", 453, 378, 15.6],
  ["1", 515, 378, 4.4],
  ["6", 519.4, 378, 4.4],
  [".", 523.9, 378, 2.2],
  ["56", 526.1, 378, 8.9],
  ["Non Taxable Allowances", 52, 327, 93.8],
  ["Qty", 384, 327, 13.3],
  ["Rate", 450, 327, 17.3],
  ["Amount", 502, 327, 30.2],
  ["Deductions", 52, 276, 43.6],
  ["Before Tax", 354, 276, 41.3],
  ["After Tax", 498, 276, 34.7],
  ["P.A.Y.G. (Tax Code W)", 52, 268, 83.1],
  ["428", 511, 266, 13.3],
  [".00", 524.3, 266, 11.1],
  ["Disbursements", 53, 215, 57.8],
  ["Bank Acct", 157, 216, 39.1],
  ["Acct Name", 268, 216, 41.3],
  ["Reference", 381, 216, 38.7],
  ["Amount", 504, 215, 30.2],
  ["Direct Credit", 53, 206, 44.4],
  ["000000000000000", 157, 206, 66.7],
  ["000001", 381, 206, 26.7],
  ["2,4", 505, 206, 11.1],
  ["24", 516.1, 206, 8.9],
  [".", 525, 206, 2.2],
  ["38", 527.2, 206, 8.9],
  ["Pay Summary", 53, 166, 52.9],
  ["This Pay", 219, 166, 32.9],
  ["YTD", 316, 166, 16],
  ["Leave Entitlement", 348, 166, 68.5],
  ["Balance", 511, 166, 30.7],
  ["2,852.38", 222, 155, 31.1],
  ["Total Gross Pay", 53, 154, 57.4],
  ["1", 290.2, 154, 4.4],
  ["7", 294.7, 154, 4.4],
  [",", 299.1, 154, 2.2],
  ["332", 301.4, 154, 13.3],
  [".", 314.7, 154, 2.2],
  ["51", 316.9, 154, 8.9],
  ["Annual Leave (Hours)", 348, 154, 77.8],
  ["0.0000", 511, 154, 24.5],
  ["Total Deductions (Before Tax)", 53, 143, 106.7],
  ["0.00", 238, 144, 15.6],
  ["0.00", 310, 144, 15.6],
  ["Total Taxable", 53, 131, 48.5],
  ["2,852.38", 222, 132, 31.1],
  ["1", 289.9, 131, 4.4],
  ["7", 294.4, 131, 4.4],
  [",", 298.8, 131, 2.2],
  ["332", 301, 131, 13.3],
  [".", 314.4, 131, 2.2],
  ["51", 316.6, 131, 8.9],
  ["Total Non-Taxable", 53, 120, 65.8],
  ["0.00", 237, 121, 15.6],
  ["0.00", 310, 120, 15.6],
  ["428", 228, 110, 13.3],
  [".00", 241.3, 110, 11.1],
  ["2", 294, 110, 4.4],
  [",598", 298.4, 110, 15.6],
  [".00", 314, 110, 11.1],
  ["P.A.Y.G.", 53, 109, 31.1],
  ["Total Deductions (After Tax)", 53, 98, 100],
  ["0.00", 237, 99, 15.6],
  ["2,424.38", 221, 89, 31.1],
  ["Nett Pay", 53, 88, 30.7],
  ["Super Guarantee", 53, 77, 61.4],
  ["1,6", 293.8, 78, 11.1],
  ["87", 304.9, 78, 8.9],
  [".", 313.8, 78, 2.2],
  ["95", 316, 78, 8.9],
  ["Superannuation", 53, 64, 60.9],
  ["Member ID", 173, 64, 40.9],
  ["Acct Name", 342, 64, 41.3],
  ["Amount", 502, 64, 30.2],
  ["Host Plus Super Fund", 53, 55, 78.3],
  ["000000000", 173, 55, 40],
  ["287.16", 510, 55, 24.5],
].map(([str, x, y, w]) => ({ str, x, y, w }));

const lines = groupRows(ITEMS, 1);
const { data } = extractFields(lines, lines.map((l) => l.text).join('\n'));

describe('extractFields — Compass Group payslip', () => {
  it('reads each value up to the next label on the row', () => {
    expect(data.employer).toBe('Compass Group Remote Hospitality Services Pty Ltd');
    expect(data.employee).toBe('Ana Maria SAMPLE');
    expect(data.location).toBe('ESS QLD Relief Team');
  });

  it('reads the period, gross, tax and worked hours', () => {
    expect(data.periodStart).toBe('2025-09-15');
    expect(data.periodEnd).toBe('2025-09-28');
    expect(data.gross).toBe(2852.38);
    expect(data.tax).toBe(428);
    expect(data.hours).toBe(80);
  });

  it('keeps ordinary time, penalties and the allowance apart', () => {
    expect(data.earnings.map((r) => [r.description, r.amount, r.kind])).toEqual([
      ['Ordinary Time - Casual', 2088.8, 'worked'],
      ['Casual Loading (25%)', 391.65, 'penalty'],
      ['Casual Late Work Penalty', 29, 'penalty'],
      ['Casual Sat Penalty (50%)', 130.55, 'penalty'],
      ['Casual Sun Penalty (75%)', 195.82, 'penalty'],
      ['Casual Laundry Allowance', 16.56, 'other'],
    ]);
  });

  it('makes a job named after the employer, at the ordinary rate', () => {
    expect(workNameFromEmployer(data.employer)).toBe('Compass Group Remote Hospitality Services');
    expect(getPayslipBaseRate(data)).toBe(26.11);
  });

  it('cleans the name saved by the old parser too', () => {
    expect(workNameFromEmployer('Employee Name: Ana Maria SAMPLE Employer: Compass Group')).toBe('Compass Group');
  });
});
