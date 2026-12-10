// src/pages/StatisticsPayslipsCalculations.jsx
// Statistics > Payslips > Calculations (/statistics/payslips/calculations).
// Read-only view of what the payslips paid:
//   1. TakeHomeHero  - pick a period (or all): take-home, gross split, $/h
//   2. ShiftsCheck   - the selected payslip against the shifts logged for it
//   3. PayPeriods    - every payslip as a row (tap to select)
//   4. TaxYearCard   - refund / owing estimate for the current tax year
// Payslips are added and edited in /statistics/payslips (Documents).

import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Calculator, FileText, ChevronRight } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import BackLink from '../components/ui/BackLink';
import Button from '../components/ui/Button';
import TakeHomeHero from '../components/stats/PayslipCalculations/TakeHomeHero';
import ShiftsCheck from '../components/stats/PayslipCalculations/ShiftsCheck';
import PayPeriods from '../components/stats/PayslipCalculations/PayPeriods';
import TaxYearCard from '../components/stats/PayslipCalculations/TaxYearCard';
import { usePayslipsData } from '../hooks/usePayslipsData';
import { useThemeColors } from '../hooks/useThemeColors';

const enter = (delay = 0) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, delay },
});

const StatisticsPayslipsCalculations = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const colors = useThemeColors();
  const {
    completePayslips: unsorted,
    country,
    currencyCode,
    formatMoney,
    aggregate,
    fiscalSummary,
    coverageByPayslipId,
  } = usePayslipsData();
  // newest period first
  const completePayslips = useMemo(
    () => [...unsorted].sort((a, b) => String(b.periodStart).localeCompare(String(a.periodStart))),
    [unsorted]
  );

  // null = not chosen yet: a single payslip is selected on its own, several start on "all"
  const [chosenId, setChosenId] = useState(null);
  const single = completePayslips.length === 1;
  const exists = completePayslips.some((p) => p.id === chosenId);
  const selectedId = single ? completePayslips[0].id : (chosenId === 'all' || exists ? chosenId : 'all');
  const selected = completePayslips.find((p) => p.id === selectedId) || null;

  const data = selected
    ? { gross: selected.gross, tax: selected.tax, net: selected.gross - selected.tax, hours: selected.hours }
    : { gross: aggregate.totalGross, tax: aggregate.totalTax, net: aggregate.totalNet, hours: aggregate.totalHours };

  const hasData = completePayslips.length > 0;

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

        {!hasData ? (
          <motion.div {...enter()} className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto" style={{ backgroundColor: colors.transparent10 }}>
              <FileText size={26} style={{ color: colors.primary }} />
            </div>
            <p className="text-sm text-gray-500 dark:text-slate-400 max-w-sm mx-auto">{t('payslipNav.empty')}</p>
            <Button onClick={() => navigate('/statistics/payslips')} themeColor={colors.primary} icon={ChevronRight} className="mx-auto">
              {t('payslipNav.documents')}
            </Button>
          </motion.div>
        ) : (
          <>
            <motion.div {...enter()}>
              <TakeHomeHero
                payslips={completePayslips}
                selectedId={selectedId}
                onSelect={setChosenId}
                data={data}
                currencyCode={currencyCode}
                employer={selected?.employer}
              />
            </motion.div>

            <AnimatePresence mode="wait" initial={false}>
              {selected && (
                <motion.div
                  key={selected.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <ShiftsCheck coverage={coverageByPayslipId[selected.id]} />
                </motion.div>
              )}
            </AnimatePresence>

            {completePayslips.length > 1 && (
              <motion.div {...enter(0.08)}>
                <PayPeriods
                  payslips={completePayslips}
                  selectedId={selectedId}
                  onSelect={(id) => { setChosenId(id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  coverageByPayslipId={coverageByPayslipId}
                  formatMoney={formatMoney}
                />
              </motion.div>
            )}

            <motion.div {...enter(0.12)}>
              <TaxYearCard fiscalSummary={fiscalSummary} country={country} currencyCode={currencyCode} formatMoney={formatMoney} />
            </motion.div>

            <Link
              to="/statistics/payslips"
              className="inline-flex items-center gap-1 px-1 text-sm font-medium hover:underline"
              style={{ color: colors.primary }}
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
