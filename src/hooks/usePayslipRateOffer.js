// src/hooks/usePayslipRateOffer.js
// What explains a pay difference on a payslip, and the fix the user can take
// right there: the payslip's rates the job doesn't have (offered, applied with
// one tap) and weekend hours the shifts don't have (with the plan that moves
// them to the period's Saturdays / Sundays, shown before saving). Shared by "Shifts vs
// payslip" in Documents and the pay check in Calculations, so the offer shows
// wherever the user is.

import { useState } from 'react';
import { useDataContext } from '../contexts/DataContext';
import { getPayslipRates, getRateChanges, applyRateChanges } from '../services/payslipRates';
import { planWeekendFix, weekendPlanChanges } from '../services/payslipWeekendPlan';
import logger from '../utils/logger';

/**
 * @param {object|null} payslip
 * @param {object|null} check - getPayslipPayCheck result for that payslip
 * @returns {{ weekend?: { payslip: number, shifts: number,
 *     fix?: { plan, applying, onApply } },
 *   rateOffer?: { changes, workName, onApply, applying } }}
 */
export function usePayslipRateOffer(payslip, check) {
  const { works = [], editJob, addBulkShifts, editShift } = useDataContext() || {};
  const [applying, setApplying] = useState(false);
  const [moving, setMoving] = useState(false);

  if (!check || !payslip || (check.status !== 'under' && check.status !== 'over')) return {};
  const rates = getPayslipRates(payslip);
  if (!rates) return {};
  const why = {};

  const payslipWeekend = rates.hours.saturday + rates.hours.sunday;
  const shiftsWeekend = (check.weekendHours?.saturday || 0) + (check.weekendHours?.sunday || 0);
  if (payslipWeekend > 0.5 && shiftsWeekend < payslipWeekend - 0.5) {
    why.weekend = { payslip: payslipWeekend, shifts: shiftsWeekend };
    const plan = planWeekendFix(payslip, check, rates);
    if (plan && addBulkShifts && editShift) {
      why.weekend.fix = {
        plan,
        applying: moving,
        onApply: async () => {
          const { newShifts, edits } = weekendPlanChanges(plan, check.workId);
          setMoving(true);
          try {
            // Shorten first: if adding fails, the total is never above the payslip's
            for (const edit of edits) await editShift(edit.id, edit.data);
            if (newShifts.length > 0) await addBulkShifts(newShifts);
          } catch (error) {
            logger.error('Moving shifts to the weekend failed', error);
            throw error;
          } finally {
            setMoving(false);
          }
        },
      };
    }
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
