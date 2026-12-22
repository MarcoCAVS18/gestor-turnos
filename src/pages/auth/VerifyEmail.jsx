// src/pages/auth/VerifyEmail.jsx
// Landing page for the link in the verification email
// (/verify-email?oobCode=…). Applies the one-time code, so it works with or
// without a session; if the user is signed in here, their state is refreshed.

import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { applyActionCode } from 'firebase/auth';
import { CheckCircle2, XCircle } from 'lucide-react';
import { auth } from '../../services/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { useEmailVerification } from '../../hooks/useEmailVerification';
import Button from '../../components/ui/Button';
import AuthLayout from '../../components/layout/AuthLayout';
import logger from '../../utils/logger';

const ERROR_KEYS = {
  'auth/expired-action-code': 'expired',
  'auth/invalid-action-code': 'invalid',
};

const VerifyEmail = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const oobCode = params.get('oobCode');
  const { currentUser, refreshUser } = useAuth();
  const { needsVerification, status: resendStatus, resend } = useEmailVerification();
  // verifying | verified | expired | invalid | error
  const [state, setState] = useState(oobCode ? 'verifying' : 'invalid');
  const applied = useRef(false);

  useEffect(() => {
    // The code is single-use: guard against StrictMode's double effect.
    if (!oobCode || applied.current) return;
    applied.current = true;
    (async () => {
      try {
        await applyActionCode(auth, oobCode);
        setState('verified');
      } catch (error) {
        logger.error('Email verification failed:', error);
        setState(ERROR_KEYS[error?.code] || 'error');
        return;
      }
      try {
        await refreshUser();
      } catch (error) {
        logger.warn('Could not refresh user after verification:', error);
      }
    })();
  }, [oobCode, refreshUser]);

  // A used link (e.g. opened twice) on an account that is already verified
  // is not an error from the user's point of view.
  const verified = state === 'verified' || (state !== 'verifying' && currentUser && !needsVerification);

  const resendLabel = {
    sending: t('auth.verifyEmail.resending'),
    sent: t('auth.verifyEmail.resent'),
    limited: t('settings.profile.verify.limited'),
    error: t('settings.profile.verify.error'),
  }[resendStatus] || t('auth.verifyEmail.resend');

  return (
    <>
      <Helmet>
        <title>{`${t('auth.verifyEmail.title')} - Orary`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <AuthLayout title="Orary" subtitle={t('auth.verifyEmail.title')}>
        {state === 'verifying' ? (
          <div className="flex flex-col items-center gap-3 py-6" role="status">
            <div className="h-8 w-8 rounded-full border-2 border-pink-200 border-t-pink-600 animate-spin" />
            <p className="text-sm text-gray-600">{t('auth.verifyEmail.verifying')}</p>
          </div>
        ) : verified ? (
          <div className="text-center">
            <CheckCircle2 size={48} className="mx-auto mb-3 text-green-600 dark:text-green-400" />
            <h2 className="text-lg font-semibold text-gray-900 mb-1">{t('auth.verifyEmail.successTitle')}</h2>
            <p className="text-sm text-gray-600 mb-5">{t('auth.verifyEmail.successBody')}</p>
            <Button className="w-full" onClick={() => navigate(currentUser ? '/dashboard' : '/login', { replace: true })}>
              {currentUser ? t('auth.verifyEmail.goToApp') : t('auth.verifyEmail.goToLogin')}
            </Button>
          </div>
        ) : (
          <div className="text-center">
            <XCircle size={48} className="mx-auto mb-3 text-red-500" />
            <h2 className="text-lg font-semibold text-gray-900 mb-1">{t('auth.verifyEmail.failedTitle')}</h2>
            <p className="text-sm text-gray-600 mb-5">{t(`auth.verifyEmail.errors.${state}`)}</p>
            {currentUser ? (
              <Button
                className="w-full"
                onClick={resend}
                disabled={resendStatus === 'sending' || resendStatus === 'sent'}
                loading={resendStatus === 'sending'}
              >
                {resendLabel}
              </Button>
            ) : (
              <>
                <p className="text-xs text-gray-500 mb-3">{t('auth.verifyEmail.signInToResend')}</p>
                <Button className="w-full" onClick={() => navigate('/login', { replace: true })}>
                  {t('auth.verifyEmail.goToLogin')}
                </Button>
              </>
            )}
          </div>
        )}
      </AuthLayout>
    </>
  );
};

export default VerifyEmail;
