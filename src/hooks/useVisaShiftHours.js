// src/hooks/useVisaShiftHours.js
// Hours a shift counts for the 88-day tracker: paid hours (unpaid breaks and
// Live Mode pauses deducted), the same figure the dashboard and weekly summary
// show. Falls back to start→end outside StatsProvider.
// Shared by useAustralia88 and useAustralia88Projection so both count alike.

import { useMemo } from 'react';
import { useStats } from '../contexts/StatsContext';
import { calculateShiftHours } from '../utils/time';

export const useVisaShiftHours = () => {
  const stats = useStats();
  const calculatePayment = stats?.calculatePayment;
  return useMemo(
    () => (calculatePayment
      ? (s) => calculatePayment(s).hours || 0
      : (s) => calculateShiftHours(s.startTime, s.endTime)),
    [calculatePayment]
  );
};

export default useVisaShiftHours;
