// src/hooks/useVisaDossier.js
// F-2: the visa record for one visa year (built live, so the card can show
// what's missing) and its PDF download. The PDF code loads only on download.

import { useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useConfigContext } from '../contexts/ConfigContext';
import { useDataContext } from '../contexts/DataContext';
import { useAustralia88 } from './useAustralia88';
import { useVisaShiftHours } from './useVisaShiftHours';
import { usePayslipsSubscription } from './usePayslipsSubscription';
import { buildVisaDossier } from '../services/visaDossier/buildDossier';
import { YEAR2_TARGET_DAYS } from '../services/australia88Service';
import { downloadFile } from '../utils/downloadFile';
import logger from '../utils/logger';

export const useVisaDossier = () => {
  const { currentUser } = useAuth();
  const { australia88Subclass } = useConfigContext() || {};
  const { shifts = [], works = [] } = useDataContext() || {};
  const { payslips = [] } = usePayslipsSubscription();
  const getShiftHours = useVisaShiftHours();
  const { year2Active, year1Target, australia88VisaYear, australia88ManualDays, australia88Year2StartDate } = useAustralia88();

  const [year, setYear] = useState(year2Active ? 2 : 1);
  // { state: 'idle' | 'working' | 'done' | 'error' }
  const [status, setStatus] = useState({ state: 'idle' });

  const dossier = useMemo(() => buildVisaDossier({
    shifts,
    works,
    payslips,
    year,
    year2StartDate: australia88VisaYear === 2 ? australia88Year2StartDate : null,
    goal: year === 2 ? YEAR2_TARGET_DAYS : year1Target,
    manualDays: australia88VisaYear === year ? (australia88ManualDays || 0) : 0,
    subclass: australia88Subclass || null,
    getShiftHours,
  }), [shifts, works, payslips, year, australia88VisaYear, australia88Year2StartDate, year1Target,
    australia88ManualDays, australia88Subclass, getShiftHours]);

  const download = async () => {
    if (status.state === 'working') return;
    setStatus({ state: 'working' });
    try {
      const { createVisaDossierPdf } = await import('../services/visaDossier/dossierPdf');
      const blob = createVisaDossierPdf(dossier, { holderName: currentUser?.displayName || '' });
      await downloadFile(blob, `orary-visa-record-year${year}-${dossier.generatedAt}.pdf`);
      setStatus({ state: 'done' });
    } catch (error) {
      logger.error('Visa record PDF failed', error);
      setStatus({ state: 'error' });
    }
  };

  return { dossier, year, setYear, canChooseYear: year2Active, status, download };
};
