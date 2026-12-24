// src/services/__tests__/payslipFiles.test.js
import { pickSlot, CLOUD_SLOTS } from '../payslipFiles';

jest.mock('../firebase', () => ({ storage: {} }));
jest.mock('firebase/storage', () => ({}));

describe('pickSlot', () => {
  it('keeps the slot a payslip already has', () => {
    expect(pickSlot([{ fileSlot: 0 }], { fileSlot: 7 })).toBe(7);
  });

  it('takes the first free slot', () => {
    expect(pickSlot([{ fileSlot: 0 }, { fileSlot: 1 }, { fileSlot: 3 }, {}], { id: 'new' })).toBe(2);
  });

  it('none left after 52', () => {
    const all = Array.from({ length: CLOUD_SLOTS }, (_, i) => ({ fileSlot: i }));
    expect(CLOUD_SLOTS).toBe(52);
    expect(pickSlot(all, { id: 'new' })).toBeNull();
  });
});
