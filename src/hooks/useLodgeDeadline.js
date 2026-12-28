// src/hooks/useLodgeDeadline.js
// For whoever chose to lodge with 88 days by 28 Feb 2027: will they make it?
// Logic in getLodgeDeadlineOutlook (australia88Service).

import { useMemo } from 'react';
import { useApp } from '../contexts/AppContext';
import { useAustralia88 } from './useAustralia88';
import { useAustralia88Projection } from './useAustralia88Projection';
import { getLodgeDeadlineOutlook, SECOND_VISA_DAYS_LEGACY } from '../services/australia88Service';
import { hasUncheckedVisaWork } from '../services/specifiedWork';

/** @returns {ReturnType<typeof getLodgeDeadlineOutlook>} null when it doesn't apply to the user */
export const useLodgeDeadline = () => {
  const { works, australia88Subclass } = useApp();
  const { isAustraliaMode, countingWorks, year1Target, year2Active } = useAustralia88();
  const projection = useAustralia88Projection();
  const applies = isAustraliaMode && !year2Active && year1Target === SECOND_VISA_DAYS_LEGACY;

  return useMemo(() => {
    if (!applies || !projection || projection.complete) return null;
    return getLodgeDeadlineOutlook(projection, {
      works: countingWorks,
      // Jobs still to be checked may add days: don't rule anything out yet
      daysMayBeMissing: hasUncheckedVisaWork(works || [], australia88Subclass),
    });
  }, [applies, projection, countingWorks, works, australia88Subclass]);
};
