// src/contexts/PremiumContext.jsx
// Context for managing premium subscriptions and Live Mode limits

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from './AuthContext';
import {
  resolveSubscriptionAndUsage,
  loadHasUsedTrial,
  isSubscriptionValid,
  canUseLiveMode,
  incrementLiveModeUsage,
  LIVE_MODE_FREE_LIMIT,
} from '../services/premiumService';
import { cancelSubscription as cancelStripeSubscription } from '../services/stripeService';
import logger from '../utils/logger';

// Create context
const PremiumContext = createContext();

// Custom hook to use context
export const usePremium = () => {
  const context = useContext(PremiumContext);
  if (!context) {
    throw new Error('usePremium must be used within a PremiumProvider');
  }
  return context;
};

// Premium colors for UI consistency
export const PREMIUM_COLORS = {
  primary: '#D4A000',      // Dark gold
  light: '#F5C518',        // Premium yellow
  lighter: '#FFF3CD',      // Soft background
  gold: '#FFD700',         // Icon gold
  text: '#1a1a1a',         // Dark text for contrast
  gradient: 'linear-gradient(135deg, #FFF3CD 0%, #F5C518 50%, #D4A000 100%)',
};

// Context provider
export const PremiumProvider = ({ children }) => {
  const { currentUser } = useAuth();

  // State
  const [subscription, setSubscription] = useState(null);
  const [isPremium, setIsPremium] = useState(false);
  const [hasUsedTrial, setHasUsedTrial] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [liveModeUsage, setLiveModeUsage] = useState({
    monthlyCount: 0,
    remaining: LIVE_MODE_FREE_LIMIT,
  });

  // Modal state (for premium upsell modal)
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);

  // Subscription state from one live listener on the user document. Payments,
  // trial conversion, cancellations from the Stripe portal and webhooks all
  // update it server-side. The first snapshot also sets the Live Mode count
  // (writing defaults or the monthly reset when needed), so the document is
  // not read a second time with getDoc.
  useEffect(() => {
    if (!currentUser?.uid) {
      setSubscription(null);
      setIsPremium(false);
      setLoading(false);
      return undefined;
    }

    const uid = currentUser.uid;
    let active = true;
    let firstSnapshot = true;
    setLoading(true);
    setError(null);

    loadHasUsedTrial(uid).then((used) => {
      if (active) setHasUsedTrial(used);
    });

    const unsubscribe = onSnapshot(
      doc(db, 'users', uid),
      async (snap) => {
        if (!firstSnapshot) {
          const sub = snap.data()?.subscription;
          if (!sub) return;
          setSubscription(sub);
          setIsPremium(isSubscriptionValid(sub));
          return;
        }
        firstSnapshot = false;
        try {
          const { subscription: subscriptionData, liveModeUsage: usageData } =
            await resolveSubscriptionAndUsage(uid, snap.exists() ? snap.data() : null);
          if (!active) return;
          setSubscription(subscriptionData);
          // Grant premium access for active, cancelling (until period ends), and
          // trialing statuses — isSubscriptionValid also checks expiryDate/trialEnd
          // so an expired subscription never keeps premium if a webhook was missed.
          setIsPremium(isSubscriptionValid(subscriptionData));
          const monthlyCount = usageData.monthlyCount || 0;
          setLiveModeUsage({
            monthlyCount,
            remaining: Math.max(0, LIVE_MODE_FREE_LIMIT - monthlyCount),
          });
        } catch (err) {
          logger.error('Error loading subscription data:', err);
          if (active) setError(err.message);
        } finally {
          if (active) setLoading(false);
        }
      },
      (err) => {
        logger.warn('Subscription listener error:', err);
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [currentUser?.uid]);

  // NOTE: upgrades are handled by the Stripe payment flow (PaymentForm →
  // stripeService.createSubscription → Cloud Functions). There is no
  // client-side upgrade path — Firestore rules would reject it.

  // Cancel subscription — calls cloud function so Stripe handles cancel_at_period_end.
  // User keeps premium access until the trial/billing period ends (status: 'cancelling').
  const cancelSubscription = useCallback(async () => {
    if (!currentUser?.uid) {
      throw new Error('User not authenticated');
    }

    try {
      setError(null);
      await cancelStripeSubscription();
      // Keep isPremium true — 'cancelling' is still a valid premium status
      setSubscription(prev => prev ? { ...prev, status: 'cancelling' } : prev);
      return { status: 'cancelling' };
    } catch (err) {
      logger.error('Error cancelling subscription:', err);
      setError(err.message);
      throw err;
    }
  }, [currentUser?.uid]);

  // Check if user can use Live Mode
  const checkLiveModeLimit = useCallback(async () => {
    if (!currentUser?.uid) {
      return { canUse: false, remaining: 0, isPremium: false };
    }

    try {
      const result = await canUseLiveMode(currentUser.uid);

      // Update local state
      if (!result.isPremium) {
        setLiveModeUsage({
          monthlyCount: result.monthlyCount || 0,
          remaining: result.remaining,
        });
      }

      return result;
    } catch (err) {
      logger.error('Error checking Live Mode limit:', err);
      return { canUse: true, remaining: LIVE_MODE_FREE_LIMIT, isPremium: false };
    }
  }, [currentUser?.uid]);

  // Record Live Mode usage (call this when a session starts)
  const recordLiveModeUsage = useCallback(async () => {
    if (!currentUser?.uid || isPremium) {
      return;
    }

    try {
      const updatedUsage = await incrementLiveModeUsage(currentUser.uid);
      setLiveModeUsage({
        monthlyCount: updatedUsage.monthlyCount,
        remaining: Math.max(0, LIVE_MODE_FREE_LIMIT - updatedUsage.monthlyCount),
      });
    } catch (err) {
      logger.error('Error recording Live Mode usage:', err);
    }
  }, [currentUser?.uid, isPremium]);

  // Open premium modal
  const openPremiumModal = useCallback(() => {
    setIsPremiumModalOpen(true);
  }, []);

  // Close premium modal
  const closePremiumModal = useCallback(() => {
    setIsPremiumModalOpen(false);
  }, []);

  const value = {
    // Subscription state
    subscription,
    isPremium,
    hasUsedTrial,
    loading,
    error,

    // Live Mode usage
    liveModeUsage,
    liveModeLimit: LIVE_MODE_FREE_LIMIT,

    // Actions
    cancelSubscription,
    checkLiveModeLimit,
    recordLiveModeUsage,

    // Modal state
    isPremiumModalOpen,
    openPremiumModal,
    closePremiumModal,

    // Colors for UI
    premiumColors: PREMIUM_COLORS,
  };

  return (
    <PremiumContext.Provider value={value}>
      {children}
    </PremiumContext.Provider>
  );
};

export default PremiumProvider;
