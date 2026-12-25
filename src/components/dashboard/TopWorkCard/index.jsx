// src/components/dashboard/TopWorkCard/index.jsx

import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Award } from 'lucide-react';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { formatCurrency } from '../../../utils/currency';
import Card from '../../ui/Card';
import Flex from '../../ui/Flex';
import { useFormatHours } from '../../../hooks/useFormatHours';

const TopWorkCard = memo(({ mostProfitableWork, className = '' }) => {
  const { t } = useTranslation();
  const fmtHours = useFormatHours();
  const colors = useThemeColors();

  // Empty state
  if (!mostProfitableWork) {
    return (
      <Card className={`${className} flex flex-col`}>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Award size={20} style={{ color: colors.primary }} className="mr-2" />
          {t('dashboard.topWork.title')}
        </h3>
        <Flex variant="center" className="py-4 flex-grow">
          <div className="text-center text-gray-400">
            <Award size={32} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">{t('dashboard.common.noDataYet')}</p>
          </div>
        </Flex>
      </Card>
    );
  }

  return (
    <Card className={`${className} flex flex-col`}>
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <Award size={20} style={{ color: colors.primary }} className="mr-2" />
        {t('dashboard.topWork.title')}
      </h3>
      {/* Always a single row: the name truncates so a long work name never
          wraps and pushes the earnings figure below it. */}
      <div className="flex flex-row items-center justify-between gap-3 flex-grow">
        <div className="flex items-center min-w-0 flex-1">
          <div
            className="w-4 h-4 rounded-full mr-3 flex-shrink-0"
            style={{ backgroundColor: mostProfitableWork.work.color }}
          />
          <div className="min-w-0">
            <p className="font-semibold text-gray-800 dark:text-gray-100 truncate">
              {mostProfitableWork.work.name}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
              {mostProfitableWork.shifts} {t('common.shifts').toLowerCase()} • {fmtHours(mostProfitableWork.hours)}h
            </p>
          </div>
        </div>
        <p
          className="text-xl font-bold flex-shrink-0 whitespace-nowrap"
          style={{ color: colors.primary }}
        >
          {formatCurrency(mostProfitableWork.earnings)}
        </p>
      </div>
    </Card>
  );
});

TopWorkCard.displayName = 'TopWorkCard';
export default TopWorkCard;
