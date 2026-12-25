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

describe('device copy is stored as bytes (WebKit cannot store a Blob in IndexedDB)', () => {
  const { toStored, fromStored } = require('../payslipFiles');
  const blobOf = (text, type, name) => {
    const b = new Blob([text], { type });
    if (name) Object.defineProperty(b, 'name', { value: name });
    // jsdom's Blob has no arrayBuffer()
    if (!b.arrayBuffer) b.arrayBuffer = () => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsArrayBuffer(b); });
    return b;
  };
  const text = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsText(blob); });

  it('keeps the bytes, the type and the name', async () => {
    const stored = await toStored(blobOf('%PDF-1.7 x', 'application/pdf', 'recibo.pdf'));
    expect(stored.bytes).toBeInstanceOf(ArrayBuffer);
    expect(stored).toMatchObject({ type: 'application/pdf', name: 'recibo.pdf' });
    const back = fromStored(stored);
    expect(back.type).toBe('application/pdf');
    expect(back.name).toBe('recibo.pdf');
    expect(await text(back)).toBe('%PDF-1.7 x');
  });

  it('reads copies saved as a Blob before, and nothing as null', () => {
    const old = new Blob(['x'], { type: 'image/jpeg' });
    expect(fromStored(old)).toBe(old);
    expect(fromStored(undefined)).toBeNull();
    expect(fromStored({})).toBeNull();
  });
});
