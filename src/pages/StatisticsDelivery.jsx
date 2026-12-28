// src/pages/StatisticsDelivery.jsx
// Sub-página de Estadísticas dedicada a Delivery.
// Ruta: /statistics/delivery  (visible solo si delivery está activo)
//
// Tiene su propio selector de período (hoy / semana / 90 días / año) que es la
// ÚNICA fuente del período: todas las tarjetas se alimentan del mismo rango,
// resolviendo la mezcla de períodos que tenía la página semanal.

import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Link, Navigate } from 'react-router-dom';
import { Bike, CalendarSearch, ArrowRight } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import { useApp } from '../contexts/AppContext';
import { useDeliveryContext } from '../contexts/DeliveryContext';
import { calculateDeliveryStats, getDeliveryPeriodRange } from '../services/calculationService';
import { calculateMileageDeduction } from '../services/mileageDeduction';
import { useThemeColors } from '../hooks/useThemeColors';
import { getLocaleFromI18n } from '../utils/locale';
import Card from '../components/ui/Card';
import SegmentedControl from '../components/ui/SegmentedControl';

import DeliverySummary from '../components/stats/DeliverySummary';
import PlatformComparison from '../components/stats/PlatformComparison';
import VehicleEfficiency from '../components/stats/VehicleEfficiency';
import FuelEfficiency from '../components/stats/FuelEfficiency';
import DeliveryHourlyAnalysis from '../components/stats/DeliveryHourlyAnalysis';

const PERIODS = [
  { id: 'today', labelKey: 'statistics.delivery.periods.today' },
  { id: 'week', labelKey: 'statistics.delivery.periods.week' },
  { id: '90days', labelKey: 'statistics.delivery.periods.days90' },
  { id: 'year', labelKey: 'statistics.delivery.periods.year' },
];

// Every period ends today (getDeliveryPeriodRange), so shifts after today are
// left out and the label says so: "16 Sep – today" (a single date for today)
const formatRange = ({ start, end }, locale, t) => {
  const fmt = (key) => new Date(`${key}T00:00:00`).toLocaleDateString(locale, { month: 'short', day: 'numeric' });
  return start === end ? fmt(start) : t('common.untilToday', { start: fmt(start) });
};

const EmptyState = ({ icon: Icon, title, text }) => {
  const colors = useThemeColors();
  const { t } = useTranslation();
  return (
    <Card className="py-10 px-6 text-center flex flex-col items-center gap-3">
      <Icon size={36} strokeWidth={1.5} style={{ color: colors.primaryText }} aria-hidden="true" />
      {title && <p className="font-semibold text-gray-800 dark:text-gray-100">{title}</p>}
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">{text}</p>
      <Link
        to="/shifts"
        className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold"
        style={{ color: colors.primaryText }}
      >
        {t('statistics.delivery.goToShifts')}
        <ArrowRight size={16} />
      </Link>
    </Card>
  );
};

const StatisticsDelivery = () => {
  const { t, i18n } = useTranslation();
  const { deliveryEnabled, holidayCountry } = useApp();
  const { deliveryWork, deliveryShifts } = useDeliveryContext();

  const [period, setPeriod] = useState('week');

  const range = useMemo(() => getDeliveryPeriodRange(period), [period]);

  // Delivery shifts that fall inside the selected period — the one list every
  // card on this page is built from.
  const periodShifts = useMemo(() => {
    return (deliveryShifts || []).filter((s) => {
      const d = s.startDate || s.date;
      return d && d >= range.start && d <= range.end;
    });
  }, [deliveryShifts, range]);

  const deliveryStats = useMemo(() => calculateDeliveryStats({
    deliveryWork,
    deliveryShifts,
    startDate: range.start,
    endDate: range.end,
  }), [deliveryWork, deliveryShifts, range]);

  // Needs every shift, not only the period's: the yearly cap counts from the
  // start of the tax year
  const mileageDeduction = useMemo(() => calculateMileageDeduction({
    shifts: deliveryShifts || [],
    works: deliveryWork || [],
    country: holidayCountry,
    range,
  }), [deliveryWork, deliveryShifts, range, holidayCountry]);

  // Gate: only reachable when delivery is enabled.
  if (!deliveryEnabled) return <Navigate to="/statistics" replace />;

  const hasAnyShift = (deliveryShifts || []).length > 0;
  const hasPeriodData = periodShifts.length > 0;
  const rangeLabel = formatRange(range, getLocaleFromI18n(i18n.language), t);

  return (
    <>
      <Helmet>
        <title>Orary — {t('statistics.delivery.title')}</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="px-4 py-6 space-y-6">
        <PageHeader
          icon={Bike}
          title={t('statistics.delivery.title')}
          subtitle={t('statistics.delivery.subtitle')}
        />

        {/* Period selector — single source of the period for the whole page */}
        <SegmentedControl
          fit
          ariaLabel={t('statistics.delivery.periodLabel')}
          value={period}
          onChange={setPeriod}
          options={PERIODS.map(({ id, labelKey }) => ({ value: id, label: t(labelKey) }))}
        />

        {!hasAnyShift ? (
          <EmptyState icon={Bike} text={t('statistics.delivery.empty')} />
        ) : !hasPeriodData ? (
          <EmptyState icon={CalendarSearch} title={rangeLabel} text={t('statistics.delivery.emptyPeriod')} />
        ) : (
          <div className="space-y-6">
            <DeliverySummary deliveryStats={deliveryStats} mileageDeduction={mileageDeduction} rangeLabel={rangeLabel} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PlatformComparison deliveryStats={deliveryStats} />
              <VehicleEfficiency vehicleStats={deliveryStats.statsByVehicle} />
            </div>

            {deliveryStats.totalExpenses > 0 && (
              <FuelEfficiency deliveryStats={deliveryStats} shifts={periodShifts} />
            )}

            <DeliveryHourlyAnalysis shifts={periodShifts} />
          </div>
        )}
      </div>
    </>
  );
};

export default StatisticsDelivery;
