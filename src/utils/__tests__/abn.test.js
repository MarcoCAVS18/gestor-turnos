import { abnDigits, isValidAbn, normalizeAbn, formatAbn } from '../abn';

describe('ABN', () => {
  it('accepts valid ABNs with or without spaces', () => {
    // ABR's published example ABN
    expect(isValidAbn('51 824 753 556')).toBe(true);
    expect(isValidAbn('51824753556')).toBe(true);
  });

  it('rejects a wrong checksum or length', () => {
    expect(isValidAbn('51 824 753 557')).toBe(false);
    expect(isValidAbn('1234')).toBe(false);
    expect(isValidAbn('')).toBe(false);
  });

  it('normalises and formats', () => {
    expect(abnDigits('51-824 753.556')).toBe('51824753556');
    expect(normalizeAbn('51 824 753 556')).toBe('51824753556');
    expect(normalizeAbn('123')).toBeNull();
    expect(formatAbn('51824753556')).toBe('51 824 753 556');
  });
});
