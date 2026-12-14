// src/components/premium/BenefitsList.jsx
// What Premium gives you, each benefit with its one-line explanation (free view).

import React from 'react';
import { useTranslation } from 'react-i18next';
import { PREMIUM_COLORS } from '../../contexts/PremiumContext';
import { PREMIUM_BENEFIT_KEYS } from './constants';

const BenefitsList = () => {
  const { t } = useTranslation();
  return (
    <ul className="space-y-3">
      {PREMIUM_BENEFIT_KEYS.map(({ key, icon: Icon }) => (
        <li key={key} className="flex items-start gap-3">
          <span className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: PREMIUM_COLORS.lighter, color: PREMIUM_COLORS.primary }}>
            <Icon size={20} />
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 dark:text-gray-100">{t(`premium.benefits.${key}`)}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t(`premium.benefits.${key}Desc`)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default BenefitsList;
