// src/services/__tests__/payslipLocate.test.js
import { groupRows, extractFields } from '../payslipParser';
import { locateMarks } from '../payslipLocate';
import { COMPASS_ITEMS } from '../__fixtures__/compassItems';

const lines = groupRows(COMPASS_ITEMS.map(([str, x, y, w]) => ({ str, x, y, w, h: 9 })), 1);
const { data } = extractFields(lines, lines.map((l) => l.text).join('\n'));

describe('locateMarks', () => {
  const marks = locateMarks(lines, data);

  it('marks every earnings row, tied to the saved row', () => {
    const rows = marks.filter((m) => m.kind !== 'total');
    expect(rows).toHaveLength(data.earnings.length);
    expect(rows.map((m) => m.earningIndex)).toEqual(data.earnings.map((_, i) => i));
    expect(rows.every((m) => m.box.w > 0 && m.box.h > 0)).toBe(true);
  });

  it('marks gross, tax and net once each, not in a year-to-date column', () => {
    const totals = marks.filter((m) => m.kind === 'total').map((m) => m.field).sort();
    expect(totals).toEqual(['gross', 'net', 'tax']);
  });

  it('a row already corrected stays tied to its saved row', () => {
    const fixed = data.earnings.map((r) => (/Sat/.test(r.description) ? { ...r, hours: 11, amount: 143.6 } : r));
    const sat = locateMarks(lines, { ...data, earnings: fixed }).find((m) => /Sat/.test(m.row?.description || ''));
    expect(fixed[sat.earningIndex].hours).toBe(11);
  });

  it('a row read again without a saved match is still marked, not editable', () => {
    const other = locateMarks(lines, { ...data, earnings: [] });
    expect(other.filter((m) => m.kind !== 'total').every((m) => m.earningIndex === null)).toBe(true);
  });
});
