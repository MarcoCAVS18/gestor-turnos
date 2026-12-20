// src/hooks/useReportExport.js
// Premium report: the period, jobs and format the user picks, how many worked
// shifts that covers, and the download. The report is built only when
// downloading, and each format's code loads only then.

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { useConfigContext } from '../contexts/ConfigContext';
import { useDataContext } from '../contexts/DataContext';
import { useDeliveryContext } from '../contexts/DeliveryContext';
import { useCalculations } from '../contexts/CalculationsContext';
import { usePayslipsSubscription } from './usePayslipsSubscription';
import { buildReport } from '../services/report/buildReport';
import { getPeriodPresets, resolvePeriod } from '../services/report/periods';
import { createReportFormat } from '../services/report/format';
import { getCurrencyFormat } from '../utils/currency';
import { isShiftCompleted } from '../utils/shiftUtils';
import { downloadFile } from '../utils/downloadFile';
import { shareImage } from '../services/share/shareImage';
import logger from '../utils/logger';

export const REPORT_FORMATS = ['pdf', 'xlsx', 'jpg'];
const shiftDate = (s) => s.startDate || s.date;

export const useReportExport = () => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const { holidayCountry } = useConfigContext() || {};
  const { shifts = [], works = [] } = useDataContext() || {};
  const { deliveryShifts = [], deliveryWork = [] } = useDeliveryContext() || {};
  const { payslips = [] } = usePayslipsSubscription();
  const { calculatePayment } = useCalculations();

  const presets = getPeriodPresets(holidayCountry);
  const [preset, setPreset] = useState('lastMonth');
  const [custom, setCustom] = useState({ from: '', to: '' });
  const [workId, setWorkId] = useState('all');
  const [format, setFormat] = useState('pdf');
  // 'idle' | 'working' | 'done' | 'error'
  const [status, setStatus] = useState('idle');

  const jobs = useMemo(() => [...works, ...deliveryWork], [works, deliveryWork]);
  const allShifts = useMemo(() => [...shifts, ...deliveryShifts.map((s) => ({ ...s, type: 'delivery' }))], [shifts, deliveryShifts]);
  const firstDate = useMemo(() => allShifts.reduce((min, s) => {
    const d = shiftDate(s);
    return d && (!min || d < min) ? d : min;
  }, null), [allShifts]);

  const period = useMemo(() => resolvePeriod(preset, { ...custom, firstDate }), [preset, custom, firstDate]);
  const workIds = workId === 'all' ? null : [workId];

  // Worked shifts the report would cover, for the line under the options
  const shiftCount = useMemo(() => {
    if (!period) return 0;
    const now = new Date();
    return allShifts.filter((s) => {
      const d = shiftDate(s);
      return d >= period.from && d <= period.to && (!workIds || workIds.includes(s.workId)) && isShiftCompleted(s, now);
    }).length;
  }, [allShifts, period, workId]); // eslint-disable-line react-hooks/exhaustive-deps

  const download = async () => {
    if (!period || status === 'working') return;
    setStatus('working');
    try {
      const report = buildReport({
        shifts, deliveryShifts, works, deliveryWorks: deliveryWork, payslips, period, workIds, calculatePayment,
      });
      const { code: currency, locale } = getCurrencyFormat();
      const options = { t, locale, holderName: currentUser?.displayName || '', currency };
      const name = `orary-report-${period.from}-to-${period.to}`;

      if (format === 'pdf') {
        const { createReportPdf } = await import('../services/report/reportPdf');
        await downloadFile(createReportPdf(report, options), `${name}.pdf`);
      } else if (format === 'xlsx') {
        const { createReportXlsx } = await import('../services/report/reportXlsx');
        await downloadFile(createReportXlsx(report, options), `${name}.xlsx`);
      } else {
        const [{ renderSvgToImage }, { default: ReportShareImage, REPORT_IMAGE_SIZE }] = await Promise.all([
          import('../services/share/storyImage'),
          import('../components/report/ReportShareImage'),
        ]);
        const f = createReportFormat(locale);
        const element = React.createElement(ReportShareImage, {
          report, t, money: (n) => f.money(n), number: (n) => f.num(n), periodLabel: f.range(period.from, period.to),
        });
        const blob = await renderSvgToImage(element, { ...REPORT_IMAGE_SIZE, type: 'image/jpeg' });
        await shareImage(blob, `${name}.jpg`, { title: t('report.image.title') });
      }
      setStatus('done');
    } catch (error) {
      logger.error('Report export failed', error);
      setStatus('error');
    }
  };

  return {
    presets, preset, setPreset, custom, setCustom,
    jobs, workId, setWorkId,
    format, setFormat,
    period, shiftCount, status, download,
  };
};

export default useReportExport;
