// src/services/__tests__/payslipEarnings.test.js
// A real YHA fortnightly payslip (personal data replaced), fed as the raw
// positioned items pdfjs returns. It has the traps the earnings detector must
// survive: the hours of "Ordinary" sit 1px below their row, the rate 25.8506
// is split in two fragments ("25.850" + "6"), and most of the gross is annual
// leave, which is not shift pay.

import { groupRows, extractFields, classifyEarning } from '../payslipParser';

const ITEMS = [
  ["MR", 60.4, 794.9, 9.6],
  ["Alex", 74.8, 794.9, 33.7],
  ["(Al)", 113.3, 794.9, 33.7],
  ["SAMPLE", 151.8, 794.9, 28.9],
  ["WORK", 185.5, 794.9, 19.2],
  ["1", 60.4, 786.9, 14.4],
  ["Example", 79.6, 786.9, 28.9],
  ["Street", 113.3, 786.9, 28.9],
  ["TOWN", 60.4, 778.9, 28.9],
  ["WEST", 94.1, 778.9, 24],
  ["QLD", 127.6, 778.9, 14.4],
  ["4000", 151.4, 778.9, 19.2],
  ["Australia", 60.4, 770.9, 43.3],
  ["EMPLOYEE PAY DETAILS", 239.2, 715.8, 72.2],
  ["Fortnight", 26.8, 706.9, 43.3],
  ["to", 84.4, 706.9, 9.6],
  ["Pay Date", 119.5, 708.2, 23.3],
  ["Emp No.", 176.4, 708.2, 22.3],
  ["Name", 257.3, 708.2, 15],
  ["Status", 454.1, 708.3, 16.8],
  ["21/09/2025", 26.1, 699.5, 48],
  ["23/09/2025", 103.6, 698.5, 48],
  ["000001", 175.6, 698.9, 28.9],
  ["SAMPLE", 257.2, 698.9, 28.9],
  ["WORKER,", 290.8, 698.9, 48.1],
  ["Alex", 343.8, 698.9, 33.7],
  ["(Al", 382.3, 698.9, 19.2],
  ["Full", 454, 698.9, 19.2],
  ["Time", 478.1, 698.9, 19.2],
  ["Pay Point", 27, 689.8, 25.1],
  ["Pay Advice", 143, 689.8, 29.4],
  ["Classification", 194.5, 689.8, 35.8],
  ["Location", 318.2, 689.8, 22.9],
  ["QL", 26.8, 682.9, 9.6],
  ["Queensland", 46, 682.9, 48.1],
  ["1", 151.6, 682.9, 4.8],
  ["OF", 161.2, 682.9, 9.6],
  ["1", 180.4, 682.9, 4.8],
  ["413", 319.6, 682.9, 14.4],
  ["Cairns", 338.8, 682.9, 28.9],
  ["Central", 372.5, 682.9, 33.7],
  ["YHA", 411, 682.9, 14.4],
  ["ELEMENTS", 119, 674.2, 31.9],
  ["ALLOWANCES / DEDUCTIONS", 348.1, 674.2, 87.8],
  ["Description", 27.6, 665.6, 30.3],
  ["Rate", 97.6, 665.2, 11.9],
  ["Hours", 154.3, 665.7, 15.9],
  ["Value", 229.9, 665.6, 14.7],
  ["Description", 256, 666.2, 30.3],
  ["Tax Ind", 432.6, 664.9, 19.3],
  ["Value", 502.8, 665, 14.7],
  ["Ordinary", 26.8, 658.9, 38.5],
  ["25.8500", 98.8, 659.1, 33.6],
  ["529.93", 218.9, 659.1, 28.8],
  ["*AustralianSuper", 257.2, 658.9, 77],
  ["E", 439.6, 658.9, 4.8],
  ["271.82", 487.6, 659.1, 28.8],
  ["20.5000", 151.4, 658.3, 33.6],
  ["Annual Leave", 26.9, 651, 57.6],
  ["25.850", 98.8, 650.7, 28.8],
  ["6", 127.6, 650.7, 4.8],
  ["60.0000", 151.9, 650, 33.6],
  ["1551.04", 213.7, 650.9, 33.6],
  ["Leave L.17.5%", 26.9, 641.6, 62.4],
  ["271.4300", 94, 641.6, 38.4],
  ["1.0000", 156.4, 641.5, 28.8],
  ["271.43", 219.1, 642, 28.8],
  ["lS P(A450)", 26.9, 633.3, 48],
  ["11.2400", 98.9, 633.2, 33.6],
  ["1.0000", 156.4, 633.5, 28.8],
  ["11.24", 223.8, 634, 24],
  ["2.40", 228.1, 626, 19.2],
  ["Laundry", 26.9, 625.2, 33.6],
  ["1", 65.2, 625.2, 4.8],
  ["2.4000", 103.3, 625.2, 28.8],
  ["1.0000", 156.4, 625.4, 28.8],
  ["SUMMARY OF EARNINGS", 238.6, 547.9, 73.8],
  ["Gross", 77.8, 539.6, 15.9],
  ["Taxable Income", 146.8, 539.2, 41.3],
  ["Pre Tax Allows/Deds", 221.4, 539.7, 54.2],
  ["Post Tax Allows/Deds", 303.5, 539.6, 57.2],
  ["Tax", 423.7, 539.2, 9.5],
  ["NET INCOME", 486, 539.5, 34.6],
  ["2366.04", 74.8, 531, 33.6],
  ["2366.04", 156.4, 531, 33.6],
  ["2.40", 251.3, 530.9, 19.2],
  [".00", 348.4, 530.9, 14.4],
  ["355.00", 415.6, 531, 28.8],
  ["2011.04", 486.8, 531, 33.6],
  ["*", 36.4, 522.9, 4.8],
  ["Employer", 46, 522.9, 38.5],
  ["Superannuation", 89.3, 522.9, 67.3],
  ["Contribution", 161.5, 522.9, 57.7],
  ["PAY DISBURSEMENT DETAILS", 79.6, 515.1, 87.9],
  ["ENTITLEMENTS / ACCRUALS", 339.7, 515.2, 83.6],
  ["Method", 27, 506.9, 19.6],
  ["Account No.", 57.8, 507.1, 32.4],
  ["BSB Code", 115, 507.2, 26.9],
  ["Bank", 153.5, 507.2, 13.5],
  ["Amount", 200.4, 507.2, 20.8],
  ["Description", 234.4, 507.2, 30.3],
  ["Entitlement", 325.1, 507.2, 30],
  ["Prorata", 407.8, 507.2, 19.3],
  ["Total", 501.3, 507.2, 13.2],
  ["EFT1", 26.8, 498.9, 19.2],
  ["000000000", 65.2, 498.9, 43.3],
  ["000-000", 113.3, 498.9, 33.7],
  ["ANZ", 151.8, 498.9, 14.4],
  ["2011.04", 194.8, 498.9, 33.6],
  ["Annual", 233.3, 498.9, 28.9],
  ["Lea", 267, 498.9, 14.4],
  ["73.79", 473.2, 498.2, 24],
  ["(", 502.8, 498.2, 4.8],
  ["6.2", 507.6, 498.2, 14.4],
  [")", 522, 498.2, 4.8],
  ["LS", 233.2, 490.9, 9.6],
  ["Leave", 247.6, 490.9, 24],
  ["-60.00", 324.4, 490.9, 28.8],
  ["(.0)", 358, 490.9, 19.2],
  ["OTHER DETAILS", 251.5, 420.3, 47.9],
  ["EMPLOYER MESSAGE", 244.2, 380.6, 63.3],
  ["YEAR TO DATE DETAILS", 239.6, 347.2, 71.1],
  ["YTD Gross", 94, 338.6, 28.5],
  ["YTD Taxable Income", 170.4, 338.6, 53.9],
  ["YTD Deductions", 284.2, 338.6, 42.5],
  ["YTD Tax", 405.1, 338.6, 22],
  ["YTD Net", 500.8, 338, 21.4],
  ["1342", 89.2, 331, 19.2],
  ["3", 108.4, 331, 4.8],
  [".", 113.2, 331, 4.8],
  ["53", 118, 331, 9.6],
  ["13423.53", 190, 331, 38.4],
  ["2013.00", 396.4, 331, 33.6],
  ["11410.53", 492.4, 331, 38.4],
  ["LEAVE THIS PERIOD", 245.3, 313.2, 59.4],
  ["Description", 25.6, 305.5, 30.3],
  ["From", 91.7, 305.3, 13.7],
  ["To", 142.2, 305.3, 6.7],
  ["Hours", 219.6, 305.3, 15.9],
  ["Description", 256.1, 305.9, 30.3],
  ["From", 318.8, 305.9, 13.7],
  ["To", 372.7, 305.9, 6.7],
  ["Hours", 439.1, 305.3, 15.9],
  ["Notes / Classifications", 243, 246.6, 66],
  ["YTD Allowances / Deductions", 232.4, 194.9, 87.2],
  ["Description", 26.6, 186.2, 30.3],
  ["Member No.", 78.2, 186.4, 31.5],
  ["Amount", 168.1, 186.5, 20.8],
  ["Bal Owing", 215.3, 186.2, 26.9],
  ["Description", 258.1, 186.2, 30.3],
  ["Member No.", 310.3, 186.4, 31.5],
  ["Amount", 398.5, 186.5, 20.8],
  ["Bal Owing", 445.2, 186.2, 26.9],
  ["Laundry", 26.8, 178.9, 33.7],
  ["1", 65.3, 178.9, 4.8],
  ["74.40", 161.2, 179, 24],
  ["Laundry", 257.2, 178.9, 33.7],
  ["2", 295.7, 178.9, 4.8],
  ["2.50", 401.2, 179, 19.2],
  ["Australian", 26.8, 170.9, 48.1],
  ["1513.06", 156.4, 171, 33.6],
  ["YHA", 26.8, 74.9, 14.4],
  ["LTD", 46.1, 74.9, 14.4],
  ["(ABN)", 444.4, 74.9, 24],
  ["94008387791", 473.2, 74.9, 52.9],
].map(([str, x, y, w]) => ({ str, x, y, w }));

const parse = () => {
  const lines = groupRows(ITEMS, 1);
  return extractFields(lines, lines.map((l) => l.text).join('\n')).data;
};

describe('groupRows', () => {
  const lines = groupRows(ITEMS, 1);
  const row = (start) => lines.find((l) => l.text.startsWith(start))?.text;

  it('keeps a row together when its items are a pixel apart', () => {
    expect(row('Ordinary')).toBe('Ordinary 25.8500 20.5000 529.93 *AustralianSuper E 271.82');
    expect(row('Laundry 1')).toBe('Laundry 1 2.4000 1.0000 2.40');
  });

  it('joins fragments that touch into one number', () => {
    expect(row('Annual Leave')).toBe('Annual Leave 25.8506 60.0000 1551.04');
  });
});

describe('extractFields — YHA payslip with annual leave', () => {
  const data = parse();

  it('reads the fortnight that ends on 21/09', () => {
    expect(data.periodStart).toBe('2025-09-08');
    expect(data.periodEnd).toBe('2025-09-21');
  });

  it('reads gross and tax of the period', () => {
    expect(data.gross).toBe(2366.04);
    expect(data.tax).toBe(355);
  });

  it('counts only the worked hours, not leave or a one-off allowance', () => {
    expect(data.hours).toBe(20.5);
  });

  it('lists every earnings row with what it pays for', () => {
    expect(data.earnings.map(({ description, rate, hours, amount, kind }) => [description, rate, hours, amount, kind])).toEqual([
      ['Ordinary', 25.85, 20.5, 529.93, 'worked'],
      ['Annual Leave', 25.8506, 60, 1551.04, 'leave'],
      ['Leave L.17.5%', 271.43, 1, 271.43, 'leave'],
      ['lS P(A450)', 11.24, 1, 11.24, 'other'],
      ['Laundry 1', 2.4, 1, 2.4, 'other'],
    ]);
  });
});

describe('classifyEarning', () => {
  it.each([
    ['Ordinary', 25.85, 38, 'worked'],
    ['Saturday', 32.31, 8, 'worked'],
    ['Overtime 1.5', 38.78, 2, 'worked'],
    ['Public Holiday', 58.16, 7.6, 'worked'],
    ['Public Holiday Not Worked', 25.85, 7.6, 'leave'],
    ['Personal Leave', 25.85, 7.6, 'leave'],
    ['Casual Loading 25%', 6.46, 38, 'penalty'],
    ['Meal Allowance', 15.6, 1, 'other'],
    ['Laundry', 2.4, 5, 'other'],
    ['XY12', 11.24, 1, 'other'],
  ])('%s (rate %s, %s h) → %s', (description, rate, hours, kind) => {
    expect(classifyEarning(description, rate, hours)).toBe(kind);
  });
});
