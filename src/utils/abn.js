// src/utils/abn.js
// Australian Business Number: 11 digits with a checksum (ABR algorithm:
// subtract 1 from the first digit, weight the digits, the sum divides by 89).
// Employers' ABNs go on the visa record (F-2) and on Form 1263.

const WEIGHTS = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];

/** The 11 digits of a typed ABN ("51 824 753 556" → "51824753556"), or ''. */
export const abnDigits = (input) => String(input ?? '').replace(/\D/g, '');

export const isValidAbn = (input) => {
  const digits = abnDigits(input);
  if (digits.length !== 11) return false;
  const sum = digits.split('').reduce((acc, d, i) => acc + (Number(d) - (i === 0 ? 1 : 0)) * WEIGHTS[i], 0);
  return sum % 89 === 0;
};

/** Value to store: the 11 digits when valid, otherwise null. */
export const normalizeAbn = (input) => (isValidAbn(input) ? abnDigits(input) : null);

/** "51824753556" → "51 824 753 556" (the way the ABR prints it). */
export const formatAbn = (input) => {
  const d = abnDigits(input);
  return d.length === 11 ? `${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 8)} ${d.slice(8)}` : String(input ?? '');
};
