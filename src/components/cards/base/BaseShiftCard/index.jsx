// src/components/cards/base/BaseShiftCard/index.jsx

import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Edit, Edit2, Trash2, Clock, Briefcase, Bike, ChevronDown, DollarSign, CircleDotDashed, Repeat, FileUp } from 'lucide-react';
import DeletedShiftCard from '../../shift/DeletedShiftCard';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../ui/Card';
import ShiftTypeBadge from '../../../shifts/ShiftTypeBadge';
import Badge from '../../../ui/Badge';
import { useThemeColors } from '../../../../hooks/useThemeColors';

import { formatCurrency, formatCurrencyExact } from '../../../../utils/currency';
import Flex from '../../../ui/Flex';
import WorkAvatar from '../../../work/WorkAvatar';
import { DELIVERY_VEHICLES, DELIVERY_PLATFORMS_AUSTRALIA } from '../../../../constants/delivery';

const BaseShiftCard = ({
  shift,
  job,
  date,
  type = 'traditional', // 'traditional' | 'delivery'
  onEdit,
  onDelete,
  showActions = true,
  variant = 'default',
  compact = false,
  shiftData,
  earningValue,
  earningLabel,
  currencySymbol,
  children
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const cardWrapperRef = useRef(null);
  const [showDetails, setShowDetails] = React.useState(false);

  if (!shift) {
    return (
      <Card variant="outlined" className="opacity-50">
        <div className="text-center text-gray-500">
          <p className="text-sm">{t('shifts.notFound')}</p>
        </div>
      </Card>
    );
  }

  if (!job && type !== 'delivery') {
    return <DeletedShiftCard shift={shift} />;
  }

  const jobData = job || {
    name: type === 'delivery' ? (shift.platform || 'Delivery') : 'Unknown Job',
    color: '#10B981',
    avatarColor: '#10B981',
    platform: shift.platform,
    vehicle: shift.vehicle,
  };

  const config = {
    traditional: {
      editIcon: Edit,
      defaultColor: colors.primary,
      badgeIcon: Briefcase,
      badgeVariant: 'primary',
      badgeLabel: t('works.traditionalBadge')
    },
    delivery: {
      editIcon: Edit2,
      defaultColor: '#10B981',
      badgeIcon: Bike,
      badgeVariant: 'success',
      badgeLabel: t('works.deliveryBadge')
    }
  };

  const currentConfig = config[type];

  // --- Avatar Logic ---
  let iconName = null;
  let avatarColor = jobData.color || jobData.avatarColor || currentConfig.defaultColor;

  if (type === 'delivery') {
    // The color is based on the platform
    if (jobData.platform) {
      const platformName = jobData.platform.toLowerCase();
      const platformData = DELIVERY_PLATFORMS_AUSTRALIA.find(p => p.name.toLowerCase() === platformName);
      if (platformData) {
        avatarColor = platformData.color;
      }
    }

    // The icon is based on the job's vehicle
    if (jobData.vehicle) {
      const vehicleName = jobData.vehicle.toLowerCase();
      const vehicleData = DELIVERY_VEHICLES.find(v => v.id === vehicleName || v.name.toLowerCase() === vehicleName);
      if (vehicleData) {
        iconName = vehicleData.id;
      } else {
        iconName = 'default';
      }
    } else {
      iconName = 'default';
    }
  }

  const BadgeIcon = currentConfig.badgeIcon;

  // Check creation method
  const isLiveShift = shift.isLive === true;
  const isBulkShift = shift.createdWith === 'bulk';

  const getCreationBadgeConfig = () => {
    if (isLiveShift) {
      return {
        icon: CircleDotDashed,
        color: 'bg-red-500',
        label: t('shifts.createdWithLiveMode')
      };
    }
    if (isBulkShift) {
      return {
        icon: Repeat,
        color: 'bg-blue-500',
        label: t('shifts.createdWithBulk')
      };
    }
    if (shift.createdWith === 'import') {
      return {
        icon: FileUp,
        color: 'bg-slate-500',
        label: t('shifts.createdWithImport')
      };
    }
    return null;
  };

  const badgeConfig = getCreationBadgeConfig();

  // Breakdown block only when there's something in it
  const hasBreakdown = Boolean(shiftData) && (
    shiftData.baseAmount !== undefined
    || ['nightAmount', 'saturdayAmount', 'sundayAmount', 'holidayAmount'].some((k) => shiftData[k] > 0)
  );

  const timeRange = shift.startTime ? `${shift.startTime}${shift.endTime ? `–${shift.endTime}` : ''}` : null;

  // Compact row (UX-4): job colour, name, time, hours and amount at a glance;
  // tap to unfold the breakdown and the edit/delete actions.
  const cardContent = (
    <Card
      variant="surface2"
      padding="none"
      className="relative overflow-hidden transition-shadow duration-200 hover:shadow-md select-none border-l-4"
      style={{ borderLeftColor: avatarColor }}
    >
      <button
        type="button"
        onClick={() => setShowDetails((v) => !v)}
        aria-expanded={showDetails}
        className="w-full flex items-center gap-3 px-3 py-2.5 text-left"
      >
        <WorkAvatar name={jobData.name} color={avatarColor} iconName={iconName} size="sm" />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <h3 className="font-semibold text-sm text-gray-800 dark:text-gray-100 truncate">{jobData.name}</h3>
            {badgeConfig && (
              <span
                className={`w-4 h-4 ${badgeConfig.color} rounded-full flex items-center justify-center flex-shrink-0`}
                title={badgeConfig.label}
                aria-label={badgeConfig.label}
              >
                <badgeConfig.icon size={9} className="text-white" />
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 tabular-nums truncate">
            {[timeRange, `${shiftData?.hours?.toFixed(1) || '0.0'}h`].filter(Boolean).join(' · ')}
          </p>
        </div>

        {earningValue !== undefined && (
          <span className="text-sm font-bold text-green-600 dark:text-green-400 tabular-nums flex-shrink-0">
            {formatCurrency(earningValue, currencySymbol)}
          </span>
        )}
        <motion.span animate={{ rotate: showDetails ? 180 : 0 }} transition={{ duration: 0.2 }} className="flex-shrink-0">
          <ChevronDown size={16} className="text-gray-400" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {showDetails && (
          <motion.div
            key="details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 pt-1 space-y-2">
              <Badge variant={currentConfig.badgeVariant} size="xs" rounded className="flex items-center gap-1 w-fit">
                <BadgeIcon size={10} />
                {currentConfig.badgeLabel}
              </Badge>
              {/* Time & Schedule */}
              <Card variant="surface" padding="sm" className="space-y-1.5">
                <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">{t('shifts.schedule')}</div>
                <Flex variant="between" className="text-xs">
                  <Flex variant="center" className="text-gray-600 dark:text-gray-400">
                    <Clock size={12} className="mr-1.5" style={{ color: avatarColor }} />
                    <span>{t('common.time')}</span>
                  </Flex>
                  <span className="font-semibold dark:text-white">{shift.startTime} - {shift.endTime}</span>
                </Flex>
                <Flex variant="between" className="text-xs">
                  <span className="text-gray-600 dark:text-gray-400">{t('common.duration')}</span>
                  <span className="font-bold" style={{ color: avatarColor }}>
                    {shiftData?.hours?.toFixed(1) || '0.0'}h
                  </span>
                </Flex>
                {/* Shift type & badges */}
                <div className="pt-1.5 border-t border-gray-100 dark:border-[rgba(255,255,255,0.08)]">
                  <Flex variant="start" className="gap-2 flex-wrap">
                    <ShiftTypeBadge shift={shift} size="xs" />
                    {children?.desktopBadge}
                  </Flex>
                </div>
              </Card>

              {/* Earnings Breakdown */}
              {earningValue !== undefined && (
                <Card variant="surface" padding="sm">
                  <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1.5">{t('common.earnings')}</div>
                  <Flex variant="between" className="items-center mb-2">
                    <Flex variant="center">
                      <DollarSign size={14} className="text-green-600 dark:text-green-400 mr-1" />
                      <span className="text-xs text-gray-600 dark:text-gray-400">{earningLabel || 'Total'}</span>
                    </Flex>
                    <span className="text-lg font-bold text-green-600">
                      {formatCurrencyExact(earningValue, currencySymbol)}
                    </span>
                  </Flex>

                  {/* Calculation breakdown - if available in shiftData */}
                  {hasBreakdown && (
                    <div className="space-y-1 pt-2 border-t border-gray-100 dark:border-[rgba(255,255,255,0.08)] text-xs">
                      {shiftData.baseAmount !== undefined && (
                        <Flex variant="between">
                          <span className="text-gray-500 dark:text-gray-400">{t('shifts.basePay')}</span>
                          <span className="font-medium dark:text-white">{formatCurrencyExact(shiftData.baseAmount, currencySymbol)}</span>
                        </Flex>
                      )}
                      {shiftData.nightAmount !== undefined && shiftData.nightAmount > 0 && (
                        <Flex variant="between">
                          <span className="text-gray-500 dark:text-gray-400">{t('shifts.nightBonus')}</span>
                          <span className="font-medium dark:text-white">{formatCurrencyExact(shiftData.nightAmount, currencySymbol)}</span>
                        </Flex>
                      )}
                      {shiftData.saturdayAmount !== undefined && shiftData.saturdayAmount > 0 && (
                        <Flex variant="between">
                          <span className="text-gray-500 dark:text-gray-400">{t('shifts.saturdayBonus')}</span>
                          <span className="font-medium dark:text-white">{formatCurrencyExact(shiftData.saturdayAmount, currencySymbol)}</span>
                        </Flex>
                      )}
                      {shiftData.sundayAmount !== undefined && shiftData.sundayAmount > 0 && (
                        <Flex variant="between">
                          <span className="text-gray-500 dark:text-gray-400">{t('shifts.sundayBonus')}</span>
                          <span className="font-medium dark:text-white">{formatCurrencyExact(shiftData.sundayAmount, currencySymbol)}</span>
                        </Flex>
                      )}
                      {shiftData.holidayAmount !== undefined && shiftData.holidayAmount > 0 && (
                        <Flex variant="between">
                          <span className="text-gray-500 dark:text-gray-400">{t('shifts.holidayBonus')}</span>
                          <span className="font-medium dark:text-white">{formatCurrencyExact(shiftData.holidayAmount, currencySymbol)}</span>
                        </Flex>
                      )}
                    </div>
                  )}
                </Card>
              )}

              {/* Additional Info - Children stats (delivery: km, orders, fuel) */}
              {children?.desktopStats && (
                <Card variant="surface" padding="sm">
                  <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1.5">
                    {type === 'delivery' ? t('shifts.deliveryInfo') : t('shifts.additionalInfo')}
                  </div>
                  {children.desktopStats}
                </Card>
              )}

              {/* Notes */}
              {shift.notes && (
                <Card variant="surface" padding="sm">
                  <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">{t('forms.shift.notes')}</div>
                  <p className="text-xs text-gray-700 dark:text-gray-300 italic leading-relaxed">{shift.notes}</p>
                </Card>
              )}

              {/* Actions */}
              {showActions && (
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit?.(shift);
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 p-2 bg-gray-50 dark:bg-[rgba(255,255,255,0.05)] border border-gray-200 dark:border-[rgba(255,255,255,0.08)] rounded-lg hover:bg-gray-100 dark:hover:bg-[rgba(255,255,255,0.08)] transition-colors text-xs font-medium text-gray-700 dark:text-gray-300"
                  >
                    <Edit size={12} />
                    {t('common.edit')}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete?.(shift);
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 p-2 bg-gray-50 dark:bg-[rgba(255,255,255,0.05)] border border-red-200 dark:border-red-500/30 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    <Trash2 size={12} />
                    {t('common.delete')}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );

  return (
    <div ref={cardWrapperRef} className="w-full relative">
      {cardContent}
    </div>
  )
};

export default BaseShiftCard;