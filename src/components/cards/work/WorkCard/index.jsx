// src/components/cards/work/WorkCard/index.jsx

import React from 'react';
import { useTranslation } from 'react-i18next';
import BaseWorkCard from '../../base/BaseWorkCard';
import { formatCurrencyExact } from '../../../../utils/currency';
import { useThemeColors } from '../../../../hooks/useThemeColors';
import Flex from '../../../ui/Flex';
import { readableTextVars } from '../../../../utils/colorUtils';

const WorkCard = (props) => {
  const { work } = props;
  const { t } = useTranslation();
  const colors = useThemeColors();

  // Rate information
  const baseRate = work?.baseRate || work?.salary || 0;
  const extraRates = [
    { key: 'night', label: t('cards.work.night') },
    { key: 'saturday', label: t('cards.work.saturday') },
    { key: 'sunday', label: t('cards.work.sunday') },
    { key: 'holidays', label: t('cards.work.holiday') },
  ].map((r) => ({ ...r, value: work?.rates?.[r.key] })).filter((r) => r.value);
  const workColor = work?.color || work?.avatarColor || colors.primary;

  return (
    <BaseWorkCard {...props} type="traditional">
      <Flex variant="between" className="text-sm">
        <span className="text-gray-600 dark:text-gray-400">{t('cards.work.baseRate')}</span>
        <span className="font-bold text-base text-readable" style={readableTextVars(workColor)}>
          {formatCurrencyExact(baseRate)}{t('cards.work.perHour')}
        </span>
      </Flex>

      {/* Penalty rates in one row */}
      {extraRates.length > 0 && (
        <div className="grid grid-cols-4 gap-1.5">
          {extraRates.map(({ key, label, value }) => (
            <div key={key} className="rounded-lg bg-gray-50 dark:bg-white/5 px-1.5 py-1.5 text-center">
              <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">{label}</p>
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-100 tabular-nums">{formatCurrencyExact(value)}</p>
            </div>
          ))}
        </div>
      )}
    </BaseWorkCard>
  );
};

export default WorkCard;
