// src/components/forms/fields/OverlapNotice.jsx
// Heads-up under the times when the shift being entered overlaps one already
// saved (any job). It never blocks saving: double jobs and corrections happen.

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';
import { useApp } from '../../../contexts/AppContext';
import { findOverlappingShift } from '../../../utils/shiftUtils';

const OverlapNotice = ({ startDate, startTime, endTime, ignoreId }) => {
  const { t } = useTranslation();
  const { allShifts = [], allJobs = [] } = useApp();

  const overlap = useMemo(
    () => findOverlappingShift({ startDate, startTime, endTime }, allShifts, ignoreId),
    [startDate, startTime, endTime, allShifts, ignoreId]
  );
  if (!overlap) return null;

  const job = allJobs.find((j) => j.id === overlap.workId)?.name || '';
  return (
    <p role="status" className="mt-2 flex items-start gap-2 rounded-xl bg-amber-50 dark:bg-amber-900/20 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
      <AlertTriangle size={14} className="flex-shrink-0 mt-0.5" aria-hidden="true" />
      <span>{t('forms.fields.overlap', { job, start: overlap.startTime, end: overlap.endTime })}</span>
    </p>
  );
};

export default OverlapNotice;
