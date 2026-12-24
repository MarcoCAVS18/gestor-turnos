// src/hooks/usePayCheckPdf.js
// Downloads the pay check of a payslip as a PDF (F-10). The PDF code is
// loaded only when asked for, like the visa record and the report.

import { useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { downloadFile } from '../utils/downloadFile';
import { localDateToISO } from '../utils/calendarUtils';
import logger from '../utils/logger';

export const usePayCheckPdf = ({ country, currencyCode }) => {
  const { currentUser } = useAuth();
  const [state, setState] = useState('idle'); // idle | working | done | error

  const download = useCallback(async (check, payslip) => {
    if (!check || !payslip) return;
    setState('working');
    try {
      const { createPayCheckPdf } = await import('../services/payCheck/payCheckPdf');
      const today = localDateToISO(new Date());
      const blob = createPayCheckPdf(check, payslip, {
        holderName: currentUser?.displayName || '',
        country,
        currencyCode,
        today,
      });
      await downloadFile(blob, `orary-pay-check-${payslip.periodStart}-${payslip.periodEnd}.pdf`);
      setState('done');
    } catch (error) {
      logger.error('Pay check PDF failed', error);
      setState('error');
    }
  }, [currentUser, country, currencyCode]);

  return { download, state };
};
