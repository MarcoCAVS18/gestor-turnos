// src/components/premium/SecurityCard.jsx
// The guarantee: cancel anytime, keep access to the end of the period, Stripe, invoices.

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Receipt } from 'lucide-react';
import { PREMIUM_COLORS } from '../../contexts/PremiumContext';

const SecurityCard = () => {
  const { t } = useTranslation();
  const items = ['cancelAnytime', 'keepAccess', 'securePayment'];

  return (
    <div>
      <h2 className="px-1 mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">{t('premium.security.title')}</h2>
      <ul className="space-y-2">
        {items.map((k) => (
          <li key={k} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
            <Check size={16} className="mt-0.5 flex-shrink-0" style={{ color: PREMIUM_COLORS.primary }} />
            {t(`premium.security.${k}`)}
          </li>
        ))}
        <li className="flex items-start gap-2 text-sm text-gray-500 dark:text-gray-400">
          <Receipt size={16} className="mt-0.5 flex-shrink-0" style={{ color: PREMIUM_COLORS.primary }} />
          {t('premium.security.invoiceNote')}
        </li>
      </ul>
    </div>
  );
};

export default SecurityCard;
