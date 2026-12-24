// src/components/stats/MonthNavigator/index.jsx
// Navegador de mes para las páginas de Resúmenes (espejo de WeekNavigator).
// No permite navegar a meses futuros (botón derecho deshabilitado en offset 0).

import React from 'react';
import { useTranslation } from 'react-i18next';
import PeriodNavigator from '../PeriodNavigator';
import { useDateLocale } from '../../../hooks/useDateLocale';

const MonthNavigator = ({ monthOffset = 0, onMonthChange, year, month }) => {
  const { t } = useTranslation();
  const dateLocale = useDateLocale();

  const changeMonth = typeof onMonthChange === 'function' ? onMonthChange : () => {};

  const getMonthTitle = () => {
    if (monthOffset === 0) return t('monthNavigator.thisMonth');
    if (monthOffset === -1) return t('monthNavigator.lastMonth');
    return t('monthNavigator.monthsAgo', { count: Math.abs(monthOffset) });
  };

  const monthLabel = (() => {
    try {
      return new Date(year, month, 1).toLocaleDateString(
        dateLocale,
        { month: 'long', year: 'numeric' }
      );
    } catch (error) {
      return '';
    }
  })();

  return (
    <PeriodNavigator
      title={getMonthTitle()}
      subtitle={monthLabel}
      onPrevious={() => changeMonth(monthOffset - 1)}
      onNext={() => changeMonth(monthOffset + 1)}
      nextDisabled={monthOffset >= 0}
      previousLabel={t('a11y.previousMonth')}
      nextLabel={t('a11y.nextMonth')}
      subtitleClassName="text-sm text-gray-600 dark:text-slate-400 capitalize"
    />
  );
};

export default MonthNavigator;
