// src/components/premium/BenefitsList.jsx
// What Premium gives you, each benefit with its one-line explanation (free view).

import React from 'react';
import { useTranslation } from 'react-i18next';
import { PREMIUM_COLORS } from '../../contexts/PremiumContext';
import { PREMIUM_BENEFIT_KEYS } from './constants';

const BenefitsList = () => {
  const { t } = useTranslation();
  return (
    <ul className="divide-y divide-gray-200 dark:divide-slate-700">
      {PREMIUM_BENEFIT_KEYS.map(({ key, icon: Icon }) => (
        <li key={key} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
          <Icon size={20} className="mt-0.5 flex-shrink-0" style={{ color: PREMIUM_COLORS.primary }} aria-hidden="true" />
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
