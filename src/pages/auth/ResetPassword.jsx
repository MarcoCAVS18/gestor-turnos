// src/pages/auth/ResetPassword.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { confirmPasswordReset } from 'firebase/auth';
import { auth } from '../../services/firebase';
import Button from '../../components/ui/Button';
import AuthLayout from '../../components/layout/AuthLayout';
import AuthField, { authInputClass } from '../../components/auth/AuthField';
import logger from '../../utils/logger';

const ResetPassword = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const oobCode = queryParams.get('oobCode');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const [passwordStrength, setPasswordStrength] = useState({
    isValid: false,
    hasMinLength: false,
    hasUpperCase: false,
    hasLowerCase: false,
    hasNumber: false
  });
  const [passwordsMatch, setPasswordsMatch] = useState(true);

  useEffect(() => {
    if (!oobCode) {
      setError(t('auth.resetPassword.invalidLink'));
    }
  }, [oobCode, t]);

  useEffect(() => {
    const strength = {
      hasMinLength: password.length >= 6,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password)
    };

    strength.isValid =
      strength.hasMinLength &&
      (
        (strength.hasUpperCase && strength.hasLowerCase) ||
        (strength.hasNumber && (strength.hasUpperCase || strength.hasLowerCase))
      );

    setPasswordStrength(strength);
  }, [password]);

  useEffect(() => {
    if (confirmPassword) {
      setPasswordsMatch(password === confirmPassword);
    } else {
      setPasswordsMatch(true);
    }
  }, [password, confirmPassword]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!passwordStrength.isValid) return setError(t('auth.errors.passwordRequirements'));
    if (!passwordsMatch) return setError(t('auth.errors.passwordsMismatch'));

    try {
      setLoading(true);
      setError('');
      await confirmPasswordReset(auth, oobCode, password);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login', { state: { passwordReset: true } });
      }, 3000);
    } catch (error) {
      logger.error('Error resetting password:', error);
      if (error.code === 'auth/expired-action-code') {
        setError(t('auth.resetPassword.expiredLink'));
      } else if (error.code === 'auth/invalid-action-code') {
        setError(t('auth.resetPassword.invalidLink'));
      } else {
        setError(t('auth.resetPassword.errorReset'));
      }
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{`${t('auth.resetPassword.subtitle')} - Orary`}</title>
        <meta name="description" content="Set a new password for your Orary account." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <AuthLayout title={t('auth.resetPassword.title')} subtitle={t('auth.resetPassword.subtitle')}>
      {error && (
        <div className="mb-3 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-3 p-3 bg-green-100 text-green-700 rounded-lg text-sm">
          {t('auth.resetPassword.success')}
        </div>
      )}

      {!success && (
        <form onSubmit={handleSubmit} className="space-y-3">
          <AuthField id="newPassword" label={t('auth.resetPassword.newPassword')}>
            <input
              id="newPassword"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={authInputClass(Boolean(password) && !passwordStrength.isValid)}
              autoComplete="new-password"
              placeholder={t('auth.register.passwordPlaceholder')}
              required
            />
            {password && (
              <div className="mt-1.5 text-xs space-y-0.5">
                <p className={passwordStrength.hasMinLength ? 'text-green-600' : 'text-gray-500'}>
                  ✓ {t('auth.register.passwordRequirements.minLength')}
                </p>
                <p className={passwordStrength.hasUpperCase ? 'text-green-600' : 'text-gray-500'}>
                  ✓ {t('auth.register.passwordRequirements.uppercase')}
                </p>
                <p className={passwordStrength.hasLowerCase ? 'text-green-600' : 'text-gray-500'}>
                  ✓ {t('auth.register.passwordRequirements.lowercase')}
                </p>
                <p className={passwordStrength.hasNumber ? 'text-green-600' : 'text-gray-500'}>
                  ✓ {t('auth.register.passwordRequirements.number')}
                </p>
              </div>
            )}
          </AuthField>

          <AuthField
            id="confirmPassword"
            label={t('auth.resetPassword.confirmPassword')}
            error={confirmPassword && !passwordsMatch ? t('auth.errors.passwordsMismatch') : null}
          >
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={authInputClass(Boolean(confirmPassword) && !passwordsMatch)}
              placeholder={t('auth.register.confirmPasswordPlaceholder')}
              autoComplete="new-password"
              required
            />
          </AuthField>

          <Button
            type="submit"
            disabled={loading || !passwordStrength.isValid || !passwordsMatch}
            loading={loading}
            loadingText={t('auth.resetPassword.resetting')}
            className="w-full"
          >
            {t('auth.resetPassword.resetButton')}
          </Button>
        </form>
      )}

      <div className="mt-3 text-center">
        <button
          onClick={() => navigate('/login')}
          className="text-sm text-pink-600 hover:text-pink-800 font-medium"
        >
          {t('auth.resetPassword.backToLogin')}
        </button>
      </div>
    </AuthLayout>
    </>
  );
};

export default ResetPassword;
