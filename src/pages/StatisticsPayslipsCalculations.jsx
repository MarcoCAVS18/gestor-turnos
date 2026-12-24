// src/pages/StatisticsPayslipsCalculations.jsx
// Statistics > Payslips > Calculations (/statistics/payslips/calculations).
// Read-only view of one payslip at a time (newest first):
//   1. PeriodPicker  - previous / next payslip, or jump to any of them
//   2. PayCheckCard  - F-10: was the work paid what the shifts say?
//   3. TakeHomeCard  - take-home, gross split, take-home per hour
//   4. TaxYearCard   - refund / owing estimate for the current tax year
// Payslips are added and edited in /statistics/payslips (Documents), the only
// upload screen: with no complete payslip this page redirects there.

import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Calculator, ChevronRight } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import BackLink from '../components/ui/BackLink';
import PeriodPicker from '../components/stats/PayslipCalculations/PeriodPicker';
import PayCheckCard from '../components/stats/PayslipCalculations/PayCheckCard';
import TakeHomeCard from '../components/stats/PayslipCalculations/TakeHomeCard';
import TaxYearCard from '../components/stats/PayslipCalculations/TaxYearCard';
import { usePayslipsData } from '../hooks/usePayslipsData';
import { usePayCheckPdf } from '../hooks/usePayCheckPdf';
import { useThemeColors } from '../hooks/useThemeColors';
import { usePayslipRateOffer } from '../hooks/usePayslipRateOffer';

const enter = (delay = 0) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, delay },
});

// Hours the take-home was paid for: worked hours plus leave hours, so a
// payslip that is mostly annual leave doesn't show a huge rate per hour.
const paidHours = (payslip) => {
  const leaveHours = (payslip.earnings || [])
    .filter((r) => r.kind === 'leave' && r.hours > 1)
    .reduce((sum, r) => sum + r.hours, 0);
  return (Number(payslip.hours) || 0) + leaveHours;
};

const StatisticsPayslipsCalculations = () => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const {
    loaded,
    completePayslips: unsorted,
    country,
    currencyCode,
    formatMoney,
    fiscalSummary,
    payCheckByPayslipId,
  } = usePayslipsData();
  const pdf = usePayCheckPdf({ country, currencyCode });

  // newest period first
  const completePayslips = useMemo(
    () => [...unsorted].sort((a, b) => String(b.periodStart).localeCompare(String(a.periodStart))),
    [unsorted]
  );

  // The newest payslip until the user picks another one
  const [chosenId, setChosenId] = useState(null);
  const selected = completePayslips.find((p) => p.id === chosenId) || completePayslips[0] || null;

  const check = selected ? payCheckByPayslipId[selected.id] : null;
  const why = usePayslipRateOffer(selected, check);

  // Nothing to calculate yet: send the user to the one place that uploads.
  // `replace` so Back doesn't bounce them here again.
  if (loaded && !selected) return <Navigate to="/statistics/payslips" replace />;


  return (
    <>
      <Helmet>
        <title>Orary — {t('payslipNav.calculations')}</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="px-4 py-6 space-y-5 max-w-3xl">
        <div className="md:hidden">
          <BackLink to="/statistics/payslips">{t('common.back')}</BackLink>
        </div>

        <PageHeader icon={Calculator} title={t('payslipNav.calculations')} subtitle={t('payslipCalc.subtitle')} />

        {selected && (
          <>
            <PeriodPicker payslips={completePayslips} selectedId={selected.id} onSelect={setChosenId} />

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selected.id}
                className="space-y-5"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <PayCheckCard
                  check={check}
                  payslip={selected}
                  formatMoney={formatMoney}
                  onDownload={() => pdf.download(check, selected)}
                  downloadState={pdf.state}
                  why={why}
                />
                <TakeHomeCard
                  data={{ gross: selected.gross, tax: selected.tax, net: selected.gross - selected.tax, hours: paidHours(selected) }}
                  currencyCode={currencyCode}
                />
              </motion.div>
            </AnimatePresence>

            <motion.div {...enter(0.08)}>
              <TaxYearCard fiscalSummary={fiscalSummary} country={country} currencyCode={currencyCode} formatMoney={formatMoney} />
            </motion.div>

            <Link
              to="/statistics/payslips"
              className="inline-flex items-center gap-1 px-1 text-sm font-medium hover:underline"
              style={{ color: colors.primaryText }}
            >
              {t('payslipCalc.manage')}
              <ChevronRight size={15} />
            </Link>
          </>
        )}
      </div>
    </>
  );
};

export default StatisticsPayslipsCalculations;
