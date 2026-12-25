// src/hooks/useFormatHours.js
// Hours as the user's language writes them, with at most one decimal:
// "22,5" in Spanish and French, "22.5" in English, "8" for whole hours.
// Callers add the unit ("h"). toFixed() always used a point, in every language.

import { useCallback } from 'react';
import { useDateLocale } from './useDateLocale';

export const useFormatHours = () => {
  const locale = useDateLocale();
  return useCallback(
    (hours) => (Number(hours) || 0).toLocaleString(locale, { maximumFractionDigits: 1 }),
    [locale]
  );
};
