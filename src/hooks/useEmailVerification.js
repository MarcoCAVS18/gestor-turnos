// src/hooks/useEmailVerification.js
// Whether the signed-in user still has to verify their email, and a resend
// action with its state. Used by the Settings notice and the /verify-email page.

import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import logger from '../utils/logger';

// Only email/password accounts verify by link; Google accounts come verified.
export const needsEmailVerification = (user) =>
  !!user &&
  !user.emailVerified &&
  (user.providerData || []).some((p) => p.providerId === 'password');

export const useEmailVerification = () => {
  const { currentUser, sendVerificationEmail } = useAuth();
  // idle | sending | sent | limited | error
  const [status, setStatus] = useState('idle');

  const resend = async () => {
    if (status === 'sending') return;
    setStatus('sending');
    try {
      await sendVerificationEmail();
      setStatus('sent');
    } catch (error) {
      logger.error('Resend verification email failed:', error);
      setStatus(error?.code === 'functions/resource-exhausted' ? 'limited' : 'error');
    }
  };

  return {
    needsVerification: needsEmailVerification(currentUser),
    status,
    resend,
  };
};
