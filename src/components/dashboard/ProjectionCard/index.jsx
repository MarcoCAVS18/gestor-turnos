// src/components/dashboard/ProjectionCard/index.jsx

import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart3, ArrowRight, CalendarClock } from 'lucide-react';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useFormatDecimal } from '../../../hooks/useFormatDecimal';
import { formatCurrency } from '../../../utils/currency';
import { useApp } from '../../../contexts/AppContext';
import Card from '../../ui/Card';
import Flex from '../../ui/Flex';
import { Link } from 'react-router-dom';

const ProjectionCard = memo(({ monthlyProjection, projectedHours, className = '' }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const fmt = useFormatDecimal();
  const { calculateMonthlyStats } = useApp();

  const renderContent = () => {
    // Nothing logged this month yet (first steps live in GettingStartedCard)
    if (!monthlyProjection || monthlyProjection <= 0) {
      return (
        <div className="w-full text-center">
          <CalendarClock size={28} className="mx-auto mb-2 text-gray-300 dark:text-slate-600" />
          <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
            {t('dashboard.projection.quietMonth')}
          </p>
          <Link
            to="/shifts"
            className="inline-flex items-center gap-1 text-xs font-medium mt-2 hover:underline"
            style={{ color: colors.primaryText }}
          >
            {t('dashboard.projection.quietMonthLink')}
            <ArrowRight size={12} />
          </Link>
        </div>
      );
    }

    const now = new Date();
    const previousMonthStats = calculateMonthlyStats(now.getFullYear(), now.getMonth() - 1);

    const getComparisonText = () => {
      if (previousMonthStats.shiftsCount === 0) {
        return t('dashboard.projection.firstMonth');
      }

      const diff = monthlyProjection - previousMonthStats.netEarnings;
      const percent = fmt(Math.abs(diff / previousMonthStats.netEarnings) * 100);

      if (diff > 0) {
        return t('dashboard.projection.moreThanLast', { amount: formatCurrency(Math.abs(diff)), percent });
      } else if (diff < 0) {
        return t('dashboard.projection.lessThanLast', { amount: formatCurrency(Math.abs(diff)), percent });
      } else {
        return t('dashboard.projection.sameAsLast');
      }
    };

    return (
      <Flex variant="between" className="w-full">
        {/* Left text */}
        <div className="flex-1">
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
            {t('dashboard.projection.keepPace')}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {getComparisonText()}
          </p>
        </div>

        {/* Right data */}
        <div className="text-right ml-4">
          <p
            className="text-3xl font-bold mb-1"
            style={{ color: colors.primary }}
          >
            {formatCurrency(monthlyProjection)}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            ~{Math.round(projectedHours || 0)} {t('common.hours').toLowerCase()}
          </p>
        </div>
      </Flex>
    );
  };

  return (
    <Card className={`${className} flex flex-col`}>
      {/* Header */}
      <div className="flex items-center mb-4">
        <BarChart3 size={20} style={{ color: colors.primary }} className="mr-2" />
        <h3 className="text-lg font-semibold dark:text-white">{t('dashboard.projection.title')}</h3>
      </div>

      {/* Content */}
      <div className="flex-grow flex items-center">
        {renderContent()}
      </div>
    </Card>
  );
});

ProjectionCard.displayName = 'ProjectionCard';
export default ProjectionCard;
