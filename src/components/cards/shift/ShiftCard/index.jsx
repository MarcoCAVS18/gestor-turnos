// src/components/cards/shift/ShiftCard/index.jsx 

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Coffee, PartyPopper, Calculator, Pause } from 'lucide-react';
import BaseShiftCard from '../../base/BaseShiftCard';
import Badge from '../../../ui/Badge';
import { useApp } from '../../../../contexts/AppContext';
import { formatCurrencyExact } from '../../../../utils/currency';
import Flex from '../../../ui/Flex';
import { useThemeColors } from '../../../../hooks/useThemeColors';
import { useFormatHours } from '../../../../hooks/useFormatHours';

const ShiftCard = (props) => {
  const { t } = useTranslation();
  const fmtHours = useFormatHours();
  const { shift, work } = props;
  const { calculatePayment, smokoEnabled, currencySymbol, defaultDiscount } = useApp();
  const colors = useThemeColors();

  // Calculate shift information
  const shiftData = React.useMemo(() => {
    if (!shift || !work) {
      return { hours: 0, totalWithDiscount: 0 };
    }

    const result = calculatePayment(shift);
    return { ...result, defaultDiscount };
  }, [shift, work, calculatePayment, defaultDiscount]);

  // Calculate detailed breakdown for display
  const calculationBreakdown = React.useMemo(() => {
    if (!shiftData || !work) return null;

    // Use the actual breakdown from shiftData (already calculated correctly by calculatePayment)
    const breakdown = shiftData.breakdown || {};
    const hoursBreakdown = shiftData.hoursBreakdown || {};
    const appliedRates = shiftData.appliedRates || {};

    // Calculate base amount from breakdown (sum of all rate types)
    const baseCalc = shiftData.total || 0;
    // Uses the work-specific rate calculatePayment actually applied (falls
    // back to the global default internally) — not the raw global value,
    // so this breakdown matches shiftData.totalWithDiscount exactly even
    // when this work has its own "Impuestos por Trabajo" override.
    const effectiveDiscount = shiftData.appliedDiscount ?? defaultDiscount;
    const discountAmount = baseCalc * (effectiveDiscount / 100);

    // Build display items for each rate type that was applied
    const rateItems = [];

    // Order: day, afternoon, night, saturday, sunday, holiday
    const rateOrder = ['day', 'afternoon', 'night', 'saturday', 'sunday', 'holiday'];

    rateOrder.forEach(rateType => {
      if (breakdown[rateType] > 0 && appliedRates[rateType] > 0) {
        const hours = hoursBreakdown[rateType] || 0;
        rateItems.push({
          type: rateType,
          label: t(`shifts.rates.${rateType}`),
          hours: hours,
          rate: appliedRates[rateType],
          amount: breakdown[rateType]
        });
      }
    });

    return {
      baseCalc,
      discountAmount,
      discountPercent: effectiveDiscount,
      rateItems,
      final: shiftData.totalWithDiscount
    };
  }, [shiftData, work, defaultDiscount, t]);

  return (
    <BaseShiftCard
      {...props}
      job={work} 
      type="traditional"
      shiftData={shiftData}
      earningValue={shiftData.totalWithDiscount}
      earningLabel={t('shifts.estimatedEarnings')}
      currencySymbol={currencySymbol}
    >
      {{
        // Holiday and Smoko Badges
        mobileBadge: (
          <>
            {shiftData.isHoliday && (
              <Badge variant="danger" size="xs" icon={PartyPopper}>
                {t('shifts.holiday')}
              </Badge>
            )}
            {shiftData.pausedMinutes > 0 && (
              <Badge variant="warning" size="xs" icon={Pause}>
                -{shiftData.pausedMinutes}min
              </Badge>
            )}
            {smokoEnabled && shiftData.smokoApplied && (
              <Badge variant="warning" size="xs" icon={Coffee}>
                -{shiftData.smokoMinutes}min
              </Badge>
            )}
          </>
        ),

        desktopBadge: (
          <>
            {shiftData.isHoliday && (
              <Badge variant="danger" size="xs" icon={PartyPopper} rounded>
                {t('shifts.holiday')}
              </Badge>
            )}
            {shiftData.pausedMinutes > 0 && (
              <Badge variant="warning" size="xs" icon={Pause} rounded>
                -{shiftData.pausedMinutes}min
              </Badge>
            )}
            {smokoEnabled && shiftData.smokoApplied && (
              <Badge variant="warning" size="xs" icon={Coffee} rounded>
                -{shiftData.smokoMinutes}min
              </Badge>
            )}
          </>
        ),

        mobileStats: work?.baseRate > 0 && calculationBreakdown && (
          <div className="pt-2 border-t mt-2" style={{ borderColor: colors.border }}>
            <div className="flex items-center gap-1 mb-2">
              <Calculator size={12} style={{ color: colors.primary }} />
              <span className="text-xs font-semibold" style={{ color: colors.text }}>
                {t('shifts.calculation')}
              </span>
            </div>
            <div className="space-y-1 text-xs">
              {/* Rate items breakdown */}
              {calculationBreakdown.rateItems && calculationBreakdown.rateItems.map((item) => (
                <Flex key={item.type} variant="between">
                  <span style={{ color: colors.textSecondary }}>
                    {fmtHours(item.hours)}h × {formatCurrencyExact(item.rate, currencySymbol)}/{t('common.perHour')} ({item.label})
                  </span>
                  <span className="font-medium" style={{ color: colors.text }}>
                    {formatCurrencyExact(item.amount, currencySymbol)}
                  </span>
                </Flex>
              ))}

              {/* Subtotal if multiple rates */}
              {calculationBreakdown.rateItems && calculationBreakdown.rateItems.length > 1 && (
                <Flex variant="between" className="pt-1 border-t" style={{ borderColor: colors.border }}>
                  <span className="font-medium" style={{ color: colors.text }}>
                    {t('shifts.subtotal')}
                  </span>
                  <span className="font-medium" style={{ color: colors.text }}>
                    {formatCurrencyExact(calculationBreakdown.baseCalc, currencySymbol)}
                  </span>
                </Flex>
              )}

              {/* Discount */}
              {calculationBreakdown.discountPercent > 0 && (
                <Flex variant="between">
                  <span style={{ color: colors.textSecondary }}>
                    {t('shifts.discount')} ({calculationBreakdown.discountPercent}%)
                  </span>
                  <span className="font-medium" style={{ color: colors.error }}>
                    -{formatCurrencyExact(calculationBreakdown.discountAmount, currencySymbol)}
                  </span>
                </Flex>
              )}

              {/* Total */}
              <Flex variant="between" className="pt-1 border-t" style={{ borderColor: colors.border }}>
                <span className="font-semibold" style={{ color: colors.text }}>
                  {t('shifts.total')}
                </span>
                <span className="font-bold text-green-600">
                  {formatCurrencyExact(calculationBreakdown.final, currencySymbol)}
                </span>
              </Flex>
            </div>
          </div>
        ),

        desktopStats: work?.baseRate > 0 && calculationBreakdown && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 mb-2">
              <Calculator size={12} style={{ color: colors.primary }} />
              <span className="text-xs font-semibold" style={{ color: colors.text }}>
                {t('shifts.calculation')}
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              {/* Rate items breakdown */}
              {calculationBreakdown.rateItems && calculationBreakdown.rateItems.map((item) => (
                <Flex key={item.type} variant="between">
                  <span style={{ color: colors.textSecondary }}>
                    {fmtHours(item.hours)}h × {formatCurrencyExact(item.rate, currencySymbol)}/{t('common.perHour')} ({item.label})
                  </span>
                  <span className="font-medium" style={{ color: colors.text }}>
                    {formatCurrencyExact(item.amount, currencySymbol)}
                  </span>
                </Flex>
              ))}

              {/* Subtotal if multiple rates */}
              {calculationBreakdown.rateItems && calculationBreakdown.rateItems.length > 1 && (
                <Flex variant="between" className="pt-1 border-t" style={{ borderColor: colors.border }}>
                  <span className="font-medium" style={{ color: colors.text }}>
                    {t('shifts.subtotal')}
                  </span>
                  <span className="font-medium" style={{ color: colors.text }}>
                    {formatCurrencyExact(calculationBreakdown.baseCalc, currencySymbol)}
                  </span>
                </Flex>
              )}

              {/* Discount */}
              {calculationBreakdown.discountPercent > 0 && (
                <Flex variant="between">
                  <span style={{ color: colors.textSecondary }}>
                    {t('shifts.discount')} ({calculationBreakdown.discountPercent}%)
                  </span>
                  <span className="font-medium" style={{ color: colors.error }}>
                    -{formatCurrencyExact(calculationBreakdown.discountAmount, currencySymbol)}
                  </span>
                </Flex>
              )}

              {/* Total */}
              <Flex variant="between" className="pt-1.5 border-t" style={{ borderColor: colors.border }}>
                <span className="font-semibold" style={{ color: colors.text }}>
                  {t('shifts.total')}
                </span>
                <span className="font-bold text-green-600">
                  {formatCurrencyExact(calculationBreakdown.final, currencySymbol)}
                </span>
              </Flex>
            </div>
          </div>
        ),
      }}
    </BaseShiftCard>
  );
};

export default ShiftCard;
