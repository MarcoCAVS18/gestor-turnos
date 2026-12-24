// src/hooks/usePayslipRateOffer.js
// What explains a pay difference on a payslip, and the fix the user can take
// right there: the payslip's rates the job doesn't have (offered, applied with
// one tap) and weekend hours the shifts don't have. Shared by "Shifts vs
// payslip" in Documents and the pay check in Calculations, so the offer shows
// wherever the user is.

import { useState } from 'react';
import { useDataContext } from '../contexts/DataContext';
import { getPayslipRates, getRateChanges, applyRateChanges } from '../services/payslipRates';
import logger from '../utils/logger';

/**
 * @param {object|null} payslip
 * @param {object|null} check - getPayslipPayCheck result for that payslip
 * @returns {{ weekend?: { payslip: number, shifts: number },
 *   rateOffer?: { changes, workName, onApply, applying } }}
 */
export function usePayslipRateOffer(payslip, check) {
  const { works = [], editJob } = useDataContext() || {};
  const [applying, setApplying] = useState(false);

  if (!check || !payslip || (check.status !== 'under' && check.status !== 'over')) return {};
  const rates = getPayslipRates(payslip);
  if (!rates) return {};
  const why = {};

  const payslipWeekend = rates.hours.saturday + rates.hours.sunday;
  const shiftsWeekend = (check.weekendHours?.saturday || 0) + (check.weekendHours?.sunday || 0);
  if (payslipWeekend > 0.5 && shiftsWeekend < payslipWeekend - 0.5) {
    why.weekend = { payslip: payslipWeekend, shifts: shiftsWeekend };
  }

  // Once applied, the job has the rates: no changes left, the offer goes away
  const work = works.find((w) => w.id === check.workId);
  const changes = getRateChanges(work, rates);
  if (work && changes.length > 0 && editJob) {
    why.rateOffer = {
      changes,
      workName: work.name,
      applying,
      onApply: async () => {
        setApplying(true);
        try {
          await editJob(work.id, applyRateChanges(work, changes));
        } catch (error) {
          logger.error('Applying payslip rates failed', error);
        } finally {
          setApplying(false);
        }
      },
    };
  }
  return why;
}
