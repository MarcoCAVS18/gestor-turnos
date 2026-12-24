// src/components/stats/WeekNavigator/index.jsx

import React from 'react';
import { useTranslation } from 'react-i18next';
import PeriodNavigator from '../PeriodNavigator';
import { useIsMobile } from '../../../hooks/useIsMobile'; // Import hook
import { useDateLocale } from '../../../hooks/useDateLocale';

const WeekNavigator = ({
  weekOffset = 0,
  onWeekChange,
  startDate,
  endDate,
  weekStart,
  weekEnd,
  variant = 'default', // 'default' or 'transparent'
}) => {
  const { t } = useTranslation();
  const dateLocale = useDateLocale();
  const isMobile = useIsMobile(); // Use hook

  const changeWeek = typeof onWeekChange === 'function' ? onWeekChange : () => {};

  // Support both naming conventions (startDate/endDate and weekStart/weekEnd)
  const start = startDate || weekStart;
  const end = endDate || weekEnd;

  // Convert to Date objects if they're strings
  const validStartDate = start instanceof Date ? start : (start ? new Date(start) : new Date());
  const validEndDate = end instanceof Date ? end : (end ? new Date(end) : new Date());

  const getWeekTitle = () => {
    if (weekOffset === 0) return t('premium.weekNavigator.thisWeek');
    if (weekOffset === -1) return t('premium.weekNavigator.lastWeek');
    if (weekOffset === 1) return t('premium.weekNavigator.nextWeek');
    if (weekOffset > 1) return t('premium.weekNavigator.inWeeks', { count: weekOffset });
    return t('premium.weekNavigator.weeksAgo', { count: Math.abs(weekOffset) });
  };

  const formatDate = (date) => {
    try {
      return date.toLocaleDateString(dateLocale, { day: 'numeric', month: 'long' });
    } catch (error) {
      return t('common.invalidDate', 'Invalid date');
    }
  };

  const isTransparent = variant === 'transparent';
  const mobileTransparent = isMobile && isTransparent;

  return (
    <PeriodNavigator
      title={getWeekTitle()}
      subtitle={`${formatDate(validStartDate)} - ${formatDate(validEndDate)}`}
      onPrevious={() => changeWeek(weekOffset - 1)}
      onNext={() => changeWeek(weekOffset + 1)}
      previousLabel={t('a11y.previousWeek')}
      nextLabel={t('a11y.nextWeek')}
      // Mobile + transparent sits under the page title: full width, no padding
      className={mobileTransparent ? 'w-full' : isTransparent ? 'p-4' : 'rounded-xl p-4'}
      titleClassName={mobileTransparent ? 'text-lg font-semibold' : isTransparent ? 'text-lg text-gray-700' : 'text-xl font-semibold'}
      subtitleClassName={mobileTransparent ? 'text-sm text-gray-500' : isTransparent ? 'text-gray-500' : 'text-sm text-gray-600'}
      buttonClassName={isMobile && !isTransparent ? 'p-3' : 'p-2'}
    />
  );
};

export default WeekNavigator;
