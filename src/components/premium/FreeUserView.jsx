// src/components/premium/FreeUserView.jsx

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Crown, CreditCard, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import { PREMIUM_COLORS } from '../../contexts/PremiumContext';
import { useApp } from '../../contexts/AppContext';
import { getLocalPrice } from '../../services/currencyService';
import { activateExistingSubscription } from '../../services/stripeService';
import PageHeader from '../layout/PageHeader';
import Card from '../ui/Card';
import HeroCard from './HeroCard';
import BenefitsList from './BenefitsList';
import PaymentForm from './PaymentForm';
import SecurityCard from './SecurityCard';
import { userErrorMessage } from '../../utils/userError';

const FreeUserView = ({ onPaymentSuccess, onProcessingStart, onPaymentError }) => {
  const { t } = useTranslation();
  const { holidayCountry } = useApp();
  const [localPrice, setLocalPrice] = useState(null);
  const [restoring, setRestoring] = useState(false);
  const [restoreError, setRestoreError] = useState(null);

  useEffect(() => {
    if (holidayCountry && holidayCountry !== 'AU') {
      getLocalPrice(holidayCountry).then(setLocalPrice).catch(() => {});
    }
  }, [holidayCountry]);

  const handleRestoreSubscription = async () => {
    setRestoring(true);
    setRestoreError(null);
    try {
      await activateExistingSubscription();
      onPaymentSuccess?.();
    } catch (err) {
      setRestoreError(userErrorMessage(err, t, 'premium.restoreError'));
    } finally {
      setRestoring(false);
    }
  };

  const checkout = (
    <Card padding="none" className="overflow-hidden">
      <div className="px-5 pt-5 pb-1 flex items-center gap-2">
        <CreditCard size={20} style={{ color: PREMIUM_COLORS.primary }} />
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('premium.paymentDetails')}</h2>
      </div>
      <div className="p-5">
        <PaymentForm onSuccess={onPaymentSuccess} onProcessingStart={onProcessingStart} onPaymentError={onPaymentError} localPrice={localPrice} />
        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-700">
          {restoreError && <p className="text-xs text-red-600 dark:text-red-400 mb-2">{restoreError}</p>}
          <button
            type="button"
            onClick={handleRestoreSubscription}
            disabled={restoring}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 transition-colors disabled:opacity-50"
          >
            <RotateCcw size={12} className={restoring ? 'animate-spin' : ''} />
            {restoring ? t('common.loading', 'Loading…') : t('premium.restoreAccess', 'Already subscribed? Restore access')}
          </button>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="px-4 py-6 space-y-6">
      <PageHeader
        title={t('premium.title')}
        subtitle={t('premium.unlockFeatures')}
        icon={Crown}
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* What you get */}
        <motion.div className="lg:col-span-3 space-y-6" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <HeroCard localPrice={localPrice} checkoutId="premium-checkout" />
          <Card>
            <BenefitsList />
          </Card>
          <div className="hidden lg:block px-1">
            <SecurityCard />
          </div>
        </motion.div>

        {/* Checkout: stays in view on desktop */}
        <motion.div id="premium-checkout" className="lg:col-span-2 lg:sticky lg:top-6 space-y-6 scroll-mt-20" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          {checkout}
          <div className="lg:hidden px-1">
            <SecurityCard />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default FreeUserView;
