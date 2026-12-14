// src/hooks/useVisaShareStats.js
// Figures for the shareable visa stories, for the year being tracked.
// Thin bridge: buildVisaShareStats (australia88Service) does the work.

import { useMemo } from 'react';
import { useAustralia88 } from './useAustralia88';
import { useAustralia88Projection } from './useAustralia88Projection';
import { buildVisaShareStats, YEAR2_TARGET_DAYS } from '../services/australia88Service';

export const useVisaShareStats = () => {
  const { hasEligibleWorks, totalVisaDays, year2Active, year2Days, year1WeeklyBreakdown, year2WeeklyBreakdown, year1Target } = useAustralia88();
  const projection = useAustralia88Projection();

  return useMemo(() => {
    if (!hasEligibleWorks) return null;
    const year = year2Active ? 2 : 1;
    return buildVisaShareStats({
      year,
      goal: year === 2 ? YEAR2_TARGET_DAYS : year1Target,
      days: year === 2 ? year2Days : totalVisaDays,
      weeklyBreakdown: year === 2 ? year2WeeklyBreakdown : year1WeeklyBreakdown,
      projection,
    });
  }, [hasEligibleWorks, totalVisaDays, year2Active, year2Days, year1WeeklyBreakdown, year2WeeklyBreakdown, projection, year1Target]);
};

export default useVisaShareStats;
