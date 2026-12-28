// src/hooks/useFormatDecimal.js
// A number as the user's language writes it, with at most one decimal:
// "12,6" in Spanish and French, "12.6" in English, "8" when whole. For hours
// and visa days; callers add the unit. Printing the raw number or using
// toFixed() always shows a point, in every language.

import { useCallback } from 'react';
import { useDateLocale } from './useDateLocale';

export const useFormatDecimal = () => {
  const locale = useDateLocale();
  return useCallback(
    (value) => (Number(value) || 0).toLocaleString(locale, { maximumFractionDigits: 1 }),
    [locale]
  );
};
