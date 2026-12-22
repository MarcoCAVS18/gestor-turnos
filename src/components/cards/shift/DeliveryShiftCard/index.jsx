// src/components/cards/shift/DeliveryShiftCard/index.jsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Package, Navigation, Fuel, DollarSign } from 'lucide-react';
import BaseShiftCard from '../../base/BaseShiftCard';
import Flex from '../../../ui/Flex';
import { getShiftGrossEarnings } from '../../../../utils/shiftUtils';
import { formatCurrencyExact } from '../../../../utils/currency';
import { useApp } from '../../../../contexts/AppContext';

const DeliveryShiftCard = (props) => {
  const { t } = useTranslation();
  const { shift } = props;
  const { currencySymbol } = useApp();

  // Calculate shift data
  const shiftData = React.useMemo(() => {
    if (!shift) {
      return { hours: 0, totalWithDiscount: 0 };
    }

    // Calculate hours manually for delivery
    const [startHour, startMinute] = shift.startTime.split(':').map(Number);
    const [endHour, endMinute] = shift.endTime.split(':').map(Number);
    let hours = (endHour + endMinute / 60) - (startHour + startMinute / 60);
    if (hours < 0) hours += 24;

    const grossEarning = getShiftGrossEarnings(shift);
    const netEarning = grossEarning - (shift.fuelExpense || 0);
    const averagePerOrder = shift.orderCount > 0 ? grossEarning / shift.orderCount : 0;

    return {
      hours: hours,
      totalWithDiscount: netEarning,
      numberOfOrders: shift.orderCount || 0,
      kilometers: shift.kilometers || 0,
      tips: shift.tips || 0,
      expenses: shift.fuelExpense || 0,
      totalEarning: grossEarning,
      baseEarning: shift.baseEarnings ?? grossEarning - (shift.tips || 0),
      averagePerOrder
    };
  }, [shift]);

  return (
    <BaseShiftCard
      {...props}
      job={props.work} 
      type="delivery"
      shiftData={shiftData}
      // We pass earning to Base to put it at the bottom
      earningValue={shiftData.totalWithDiscount}
      earningLabel={t('shifts.netEarnings')}
    >
      {{
        // Mobile stats - Orders and km (NO Earning, only physical stats)
        mobileStats: (
          <Flex variant="between" className="pt-2 border-t border-gray-100">
            <Flex variant="center" className="space-x-4 text-sm text-gray-600">
              {shiftData.numberOfOrders > 0 && (
                <Flex variant="center">
                  <Package size={12} className="mr-1 text-blue-500" />
                  <span>{shiftData.numberOfOrders}</span>
                </Flex>
              )}

              {shiftData.kilometers > 0 && (
                <Flex variant="center">
                  <Navigation size={12} className="mr-1 text-purple-500" />
                  <span>{shiftData.kilometers}{t('common.km')}</span>
                </Flex>
              )}
            </Flex>
          </Flex>
        ),

        // Desktop stats - Complete delivery breakdown for expanded view
        desktopStats: (
          <div className="space-y-2 text-xs">
            {/* Orders & Kilometers */}
            <Flex variant="between">
              <Flex variant="center" className="text-gray-600 dark:text-gray-400">
                <Package size={12} className="mr-1.5 text-blue-500" />
                <span>{t('cards.shift.orders')}</span>
              </Flex>
              <span className="font-semibold dark:text-white">{shiftData.numberOfOrders || 0}</span>
            </Flex>

            {shiftData.kilometers > 0 && (
              <Flex variant="between">
                <Flex variant="center" className="text-gray-600 dark:text-gray-400">
                  <Navigation size={12} className="mr-1.5 text-purple-500" />
                  <span>{t('cards.shift.distance')}</span>
                </Flex>
                <span className="font-semibold dark:text-white">{shiftData.kilometers} {t('common.km')}</span>
              </Flex>
            )}

            {/* Earnings breakdown */}
            <div className="pt-2 border-t border-gray-100 dark:border-[rgba(255,255,255,0.08)] space-y-1.5">
              <Flex variant="between">
                <span className="text-gray-500 dark:text-gray-400">{t('cards.shift.baseEarnings')}</span>
                <span className="font-medium dark:text-white">{formatCurrencyExact(shiftData.baseEarning, currencySymbol)}</span>
              </Flex>

              {shiftData.tips > 0 && (
                <Flex variant="between">
                  <Flex variant="center" className="text-gray-500 dark:text-gray-400">
                    <DollarSign size={10} className="mr-1 text-green-600 dark:text-green-400" />
                    <span>{t('shifts.tips')}</span>
                  </Flex>
                  <span className="font-medium text-green-600">{formatCurrencyExact(shiftData.tips, currencySymbol)}</span>
                </Flex>
              )}

              {shiftData.expenses > 0 && (
                <Flex variant="between">
                  <Flex variant="center" className="text-gray-500 dark:text-gray-400">
                    <Fuel size={10} className="mr-1 text-orange-600 dark:text-orange-400" />
                    <span>{t('cards.shift.fuelExpense')}</span>
                  </Flex>
                  <span className="font-medium text-red-600 dark:text-red-400">-{formatCurrencyExact(shiftData.expenses, currencySymbol)}</span>
                </Flex>
              )}

              {shiftData.averagePerOrder > 0 && (
                <Flex variant="between" className="pt-1.5 border-t border-gray-50 dark:border-[rgba(255,255,255,0.05)]">
                  <span className="text-gray-500 dark:text-gray-400">{t('cards.shift.avgPerOrder')}</span>
                  <span className="font-semibold text-blue-600">{formatCurrencyExact(shiftData.averagePerOrder, currencySymbol)}</span>
                </Flex>
              )}
            </div>
          </div>
        ),
      }}
    </BaseShiftCard>
  );
};

export default DeliveryShiftCard;
