// src/components/premium/PaymentForm.jsx

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, Receipt } from 'lucide-react';
import { CardNumberElement, CardExpiryElement, CardCvcElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useAuth } from '../../contexts/AuthContext';
import { PREMIUM_COLORS, usePremium } from '../../contexts/PremiumContext';
import { createSubscription, isStripeTestMode } from '../../services/stripeService';
import { AUD_PRICE } from '../../services/currencyService';
import Button from '../ui/Button';
import Disclosure from '../ui/Disclosure';
import { CARD_NUMBER_OPTIONS, CARD_EXPIRY_OPTIONS, CARD_CVC_OPTIONS, COUNTRIES } from './constants';
import { useConfigContext } from '../../contexts/ConfigContext';
import logger from '../../utils/logger';
import { trackPremiumUpgradeClick } from '../../utils/analytics';
import { AppError, userErrorMessage } from '../../utils/userError';

// Same look as the app's other fields; Stripe's card inputs sit inside matching boxes
const FIELD = 'w-full px-3 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-base text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2';
const STRIPE_BOX = 'px-3 py-3.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white transition-shadow focus-within:ring-2';
const RING = { '--tw-ring-color': PREMIUM_COLORS.primary };

const PaymentForm = ({ onSuccess, onProcessingStart, onPaymentError, localPrice }) => {
  const { t } = useTranslation();
  const stripe = useStripe();
  const elements = useElements();
  const { currentUser } = useAuth();
  const { hasUsedTrial } = usePremium();
  // holidayCountry es el país detectado/seleccionado por el usuario en Settings.
  // Lo usamos como valor inicial del país de facturación para no asumir siempre 'AU'.
  const { holidayCountry } = useConfigContext() || {};
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [billingDetails, setBillingDetails] = useState({
    name: '',
    country: holidayCountry || 'AU',
    postalCode: '',
    city: '',
    address: '',
  });

  // Pre-fill name from user profile
  useEffect(() => {
    if (currentUser?.displayName) {
      setBillingDetails(prev => ({ ...prev, name: currentUser.displayName }));
    }
  }, [currentUser?.displayName]);

  const handleBillingChange = (field) => (e) => {
    setBillingDetails(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      setError(t('premium.payment.systemNotReady'));
      return;
    }

    trackPremiumUpgradeClick();
    setLoading(true);
    setError(null);

    try {
      const cardNumberElement = elements.getElement(CardNumberElement);

      if (!cardNumberElement) {
        throw new Error(t('premium.payment.cardInputNotFound'));
      }

      // Step 1: tokenize card while Elements are still mounted
      const { error: pmError, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardNumberElement,
        billing_details: {
          email: currentUser?.email,
          name: billingDetails.name || currentUser?.displayName,
          address: {
            country: billingDetails.country,
            postal_code: billingDetails.postalCode,
            city: billingDetails.city || undefined,
            line1: billingDetails.address || undefined,
          },
        },
      });

      if (pmError) {
        logger.error('[Premium] Payment method error:', pmError);
        throw Object.assign(new Error(pmError.message), { code: pmError.code, localizedMessage: pmError.message });
      }

      // Step 2: card tokenized — safe to switch to processing overlay now
      onProcessingStart?.();

      const result = await createSubscription(
        paymentMethod.id,
        currentUser?.email,
        billingDetails.name || currentUser?.displayName,
        {
          country: billingDetails.country,
          postal_code: billingDetails.postalCode,
          city: billingDetails.city || undefined,
          line1: billingDetails.address || undefined,
        }
      );

      if (!result) {
        throw new AppError('premium.payment.noResponse');
      }

      const successStatuses = ['success', 'active', 'succeeded', 'processing', 'trial'];
      if (successStatuses.includes(result.status)) {
        onSuccess(result);
      } else if (result.error) {
        throw new AppError('premium.payment.unexpectedError', { cause: result.error });
      } else {
        logger.error('[Premium] Unexpected result status:', result.status, result);
        throw new AppError('premium.payment.processingFailed', { params: { status: result.status || 'unknown' } });
      }
    } catch (err) {
      logger.error('[Premium] Payment error:', err);
      setError(userErrorMessage(err, t, 'premium.payment.unexpectedError'));
      onPaymentError?.();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} autoComplete="on">
      {/* Test Mode Banner */}
      {isStripeTestMode && (
        <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <p className="text-orange-700 text-sm font-semibold">{t('premium.payment.testMode')}</p>
          <p className="text-orange-600 text-xs mt-1">
            {t('premium.payment.testModeDesc')} <code className="bg-orange-100 px-1 rounded">4242 4242 4242 4242</code> {t('premium.payment.testModeDateCvc')}
          </p>
        </div>
      )}

      {/* Card first: it's what people expect to fill in */}
      <div className="space-y-3 mb-5">
        <div>
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">{t('premium.payment.cardNumber')}</label>
          <div className={STRIPE_BOX} style={RING}>
            <CardNumberElement options={CARD_NUMBER_OPTIONS} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5 truncate">{t('premium.payment.expiryDate')}</label>
            <div className={STRIPE_BOX} style={RING}>
              <CardExpiryElement options={CARD_EXPIRY_OPTIONS} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5 truncate">{t('premium.payment.cvc')}</label>
            <div className={STRIPE_BOX} style={RING}>
              <CardCvcElement options={CARD_CVC_OPTIONS} />
            </div>
          </div>
        </div>
      </div>

      {/* Billing: name, country and postcode; full address only if wanted */}
      <div className="space-y-3 mb-5">
        <div>
          <label htmlFor="billing-name" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">{t('premium.payment.cardholderName')}</label>
          <input
            id="billing-name"
            type="text"
            value={billingDetails.name}
            onChange={handleBillingChange('name')}
            placeholder={t('premium.payment.fullNameOnCard')}
            required
            autoComplete="cc-name"
            className={FIELD}
            style={RING}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="billing-country" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">{t('premium.payment.country')}</label>
            <select
              id="billing-country"
              value={billingDetails.country}
              onChange={handleBillingChange('country')}
              required
              autoComplete="billing country"
              className={FIELD}
              style={RING}
            >
              {COUNTRIES.map(c => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="billing-postcode" className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">{t('premium.payment.postalCode')}</label>
            <input
              id="billing-postcode"
              type="text"
              value={billingDetails.postalCode}
              onChange={handleBillingChange('postalCode')}
              placeholder={t('premium.payment.postalCodePlaceholder')}
              required
              autoComplete="billing postal-code"
              className={FIELD}
              style={RING}
            />
          </div>
        </div>
        <Disclosure label={t('premium.payment.addAddress')} defaultOpen={Boolean(billingDetails.city || billingDetails.address)}>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={billingDetails.city}
              onChange={handleBillingChange('city')}
              placeholder={t('premium.payment.cityPlaceholder')}
              aria-label={t('premium.payment.city')}
              autoComplete="billing address-level2"
              className={FIELD}
              style={RING}
            />
            <input
              type="text"
              value={billingDetails.address}
              onChange={handleBillingChange('address')}
              placeholder={t('premium.payment.addressPlaceholder')}
              aria-label={t('premium.payment.address')}
              autoComplete="billing street-address"
              className={FIELD}
              style={RING}
            />
          </div>
        </Disclosure>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Trial Notice — only shown if user hasn't used trial */}
      {!hasUsedTrial && (
        <div
          className="flex items-start gap-3 p-3 rounded-xl mb-4"
          style={{ backgroundColor: `${PREMIUM_COLORS.lighter}50` }}
        >
          <Receipt size={18} style={{ color: PREMIUM_COLORS.primary }} className="flex-shrink-0 mt-0.5" />
          <p
            className="text-sm text-gray-600"
            dangerouslySetInnerHTML={{
              __html: t('premium.payment.trialNotice', {
                price: localPrice ? `~${localPrice.symbol}${localPrice.amount} ${localPrice.currency}` : `A$${AUD_PRICE} AUD`,
                email: currentUser?.email,
              })
            }}
          />
        </div>
      )}

      {/* Submit Button */}
      <Button
        type="submit"
        variant="premium"
        className="w-full"
        size="lg"
        loading={loading}
        loadingText={hasUsedTrial ? t('premium.payment.processing') : t('premium.payment.settingUpTrial')}
        disabled={!stripe || loading}
      >
        {hasUsedTrial ? t('premium.payment.subscribe') : t('premium.payment.startTrial')}
      </Button>

      {/* Security Note */}
      <div className="flex items-center justify-center gap-2 text-xs text-gray-400 mt-3">
        <Shield size={14} />
        <span>{t('premium.payment.securePayment')}</span>
      </div>
    </form>
  );
};

export default PaymentForm;
