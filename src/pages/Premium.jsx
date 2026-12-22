// src/pages/Premium.jsx
// Premium subscription page - orchestrator

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { Elements } from '@stripe/react-stripe-js';
import { usePremium } from '../contexts/PremiumContext';
import { getStripe } from '../services/stripeService';
import { trackPurchase, trackTrialStart } from '../utils/analytics';
import SuccessCelebration from '../components/premium/SuccessCelebration';
import ProcessingPaymentOverlay from '../components/premium/ProcessingPaymentOverlay';
import PremiumUserView from '../components/premium/PremiumUserView';
import FreeUserView from '../components/premium/FreeUserView';

const PremiumContent = () => {
  const { t } = useTranslation();
  const { isPremium } = usePremium();
  // 'idle' | 'processing' | 'success'
  const [paymentState, setPaymentState] = useState('idle');
  const [trialEnd, setTrialEnd] = useState(null);

  const handleProcessingStart = () => setPaymentState('processing');

  const handlePaymentSuccess = (result) => {
    if (result?.status === 'trial') {
      setTrialEnd(result.trialEnd);
      trackTrialStart();
    } else {
      trackPurchase('subscription');
    }
    setPaymentState('success');
    setTimeout(() => window.location.reload(), 6000);
  };

  // Called when payment errors AFTER the overlay is shown — return to form
  const handlePaymentError = () => setPaymentState('idle');

  if (paymentState === 'processing') {
    return <ProcessingPaymentOverlay onRetry={handlePaymentError} />;
  }

  if (paymentState === 'success') {
    return <SuccessCelebration isTrial={trialEnd !== null} trialEnd={trialEnd} />;
  }

  if (isPremium) {
    return <PremiumUserView />;
  }

  return (
    <>
      <Helmet>
        <title>{`${t('premium.title')} - Orary`}</title>
        <meta name="description" content="Unlock advanced analytics, PDF/Excel exports, and premium features for $2.99 AUD/month." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <FreeUserView
        onPaymentSuccess={handlePaymentSuccess}
        onProcessingStart={handleProcessingStart}
        onPaymentError={handlePaymentError}
      />
    </>
  );
};

// Wrap with Stripe Elements Provider. Card errors from Stripe.js come in this
// locale, so they match the app language.
const STRIPE_LOCALES = ['en', 'es', 'fr'];
const Premium = () => {
  const { i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2);
  return (
    <Elements stripe={getStripe()} options={{ locale: STRIPE_LOCALES.includes(lang) ? lang : 'auto' }}>
      <PremiumContent />
    </Elements>
  );
};

export default Premium;
