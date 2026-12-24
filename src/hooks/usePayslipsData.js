// src/hooks/usePayslipsData.js
// Fuente única de datos de recibos (payslips): suscripción Firestore en tiempo
// real + valores derivados (agregados, desglose, año fiscal, cobertura de
// turnos por período). La consumen la página Documentos (via PayslipCard) y
// la página Cálculos.

import { useMemo, useCallback } from 'react';
import { useConfigContext } from '../contexts/ConfigContext';
import { useDataContext } from '../contexts/DataContext';
import { useCalculations } from '../contexts/CalculationsContext';
import { usePayslipsSubscription } from './usePayslipsSubscription';
import {
  calculateAggregateRefund,
  buildPayslipBreakdown,
  SUPPORTED_COUNTRIES,
  getCurrentFiscalYear,
  groupPayslipsByFiscalYear,
  buildFiscalYearSummary,
  getPayslipShiftCoverage,
} from '../services/payslipService';
import { getPayslipPayCheck } from '../services/payslipPayCheck';
import { isComplete, toNumeric } from '../components/stats/PayslipCard/helpers';
import { getCurrencyFormat } from '../utils/currency';

export const usePayslipsData = () => {
  const { holidayCountry } = useConfigContext() || {};
  const { shifts = [], works = [] } = useDataContext() || {};
  const { calculatePayment } = useCalculations() || {};

  // Lista suscrita en tiempo real desde Firestore (cross-device)
  const { payslips, loaded } = usePayslipsSubscription();

  // País aplicable (solo los soportados por el parser de recibos)
  const country = useMemo(() => {
    if (holidayCountry && SUPPORTED_COUNTRIES.includes(holidayCountry)) {
      return holidayCountry;
    }
    return null;
  }, [holidayCountry]);

  const currencyCode = { AU: 'AUD', NZ: 'NZD', GB: 'GBP', IE: 'EUR' }[country] || 'AUD';
  const formatMoney = useCallback((amount) => {
    try {
      // Same locale as the rest of the app (utils/currency.js, AnimatedNumber)
      return new Intl.NumberFormat(getCurrencyFormat().locale, {
        style: 'currency',
        currency: currencyCode,
        maximumFractionDigits: 2,
      }).format(amount || 0);
    } catch {
      return `${Number(amount || 0).toFixed(2)} ${currencyCode}`;
    }
  }, [currencyCode]);

  // Solo entran al cálculo los completos
  const completePayslips = useMemo(
    () => payslips.filter(isComplete).map(toNumeric),
    [payslips]
  );

  const aggregate = useMemo(
    () => calculateAggregateRefund(completePayslips, country),
    [completePayslips, country]
  );

  const breakdown = useMemo(
    () => buildPayslipBreakdown(completePayslips),
    [completePayslips]
  );

  // Resumen del año fiscal vigente
  const fiscalSummary = useMemo(() => {
    if (!country) return null;
    const currentFY = getCurrentFiscalYear(country);
    if (!currentFY) return null;
    const groups = groupPayslipsByFiscalYear(completePayslips, country);
    const inCurrentFY = groups[currentFY.label]?.payslips || [];
    return {
      currentFY,
      inCurrentFY,
      summary: inCurrentFY.length > 0 ? buildFiscalYearSummary(inCurrentFY, currentFY, country) : null,
    };
  }, [completePayslips, country]);

  // Cobertura de turnos por payslip (día por día) — base del detector de
  // discrepancias nómina vs horas. Comparten esto Documentos y Cálculos.
  const coverageByPayslipId = useMemo(() => {
    const map = {};
    completePayslips.forEach((p) => {
      map[p.id] = getPayslipShiftCoverage(shifts, p);
    });
    return map;
  }, [completePayslips, shifts]);

  // F-10: worked pay on each payslip against the pay of its shifts
  const payCheckByPayslipId = useMemo(() => {
    const map = {};
    completePayslips.forEach((p) => {
      map[p.id] = getPayslipPayCheck({ payslip: p, shifts, works, calculatePayment });
    });
    return map;
  }, [completePayslips, shifts, works, calculatePayment]);

  return {
    payslips,
    loaded,
    completePayslips,
    country,
    currencyCode,
    formatMoney,
    aggregate,
    breakdown,
    fiscalSummary,
    coverageByPayslipId,
    payCheckByPayslipId,
  };
};

export default usePayslipsData;
