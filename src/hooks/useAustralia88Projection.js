// src/hooks/useAustralia88Projection.js
// Finish line for the visa year being tracked: when the roster gets the user
// to the goal, an estimate at their pace when it doesn't, and what the
// current week still needs to count as a full one. Logic lives in
// projectVisaProgress (australia88Service); this hook only feeds it the
// active year's goal, days so far and window.

import { useMemo } from 'react';
import { useDataContext } from '../contexts/DataContext';
import { useAustralia88 } from './useAustralia88';
import { useVisaShiftHours } from './useVisaShiftHours';
import { projectVisaProgress, YEAR2_TARGET_DAYS } from '../services/australia88Service';

/**
 * @returns {ReturnType<typeof projectVisaProgress> & { year: 1 | 2 } | null}
 *   null when the tracker is off (no eligible job).
 */
export const useAustralia88Projection = () => {
  const { shifts } = useDataContext();
  const getShiftHours = useVisaShiftHours();
  const { hasEligibleWorks, countingWorks, totalVisaDays, year2Active, year2Days, australia88Year2StartDate, year1Target } = useAustralia88();

  return useMemo(() => {
    if (!hasEligibleWorks) return null;
    const year = year2Active ? 2 : 1;
    const projection = projectVisaProgress({
      shifts,
      works: countingWorks,
      getShiftHours,
      currentDays: year === 2 ? year2Days : Math.min(totalVisaDays, year1Target),
      target: year === 2 ? YEAR2_TARGET_DAYS : year1Target,
      // Year 2 counts only from its cutover; Year 1 uses the whole history
      sinceDate: year === 2 ? australia88Year2StartDate || null : null,
    });
    return projection && { ...projection, year };
  }, [hasEligibleWorks, shifts, countingWorks, getShiftHours, totalVisaDays, year2Active, year2Days, australia88Year2StartDate, year1Target]);
};

export default useAustralia88Projection;
