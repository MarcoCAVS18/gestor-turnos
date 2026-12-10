// src/hooks/useHasCompletePayslips.js
// Does the user have at least one payslip complete enough to calculate with?
// Used to gate the Calculations entry points (sidebar, More, Documents).
// While the first snapshot hasn't arrived, `hasComplete` is null: callers
// keep the entry enabled instead of flashing it disabled, and the page
// itself redirects if it turns out to be empty.

import { useMemo } from 'react';
import { usePayslipsSubscription } from './usePayslipsSubscription';
import { isComplete } from '../components/stats/PayslipCard/helpers';

export const useHasCompletePayslips = () => {
  const { payslips, loaded } = usePayslipsSubscription();
  return useMemo(
    () => ({ loaded, hasComplete: loaded ? payslips.some(isComplete) : null }),
    [payslips, loaded]
  );
};

export default useHasCompletePayslips;
