// src/pages/auth/Register.jsx

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../../contexts/AuthContext';
import { hasProfanity } from '../../utils/profanityFilter';
import Button from '../../components/ui/Button';
import AuthLayout from '../../components/layout/AuthLayout';
import GoogleAuthButton from '../../components/auth/GoogleAuthButton';
import AuthDivider from '../../components/auth/AuthDivider';
import PasswordInput from '../../components/auth/PasswordInput';

const Register = () => {
  const { t } = useTranslation();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const { signup, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.redirectTo || '/';

  const [emailValid, setEmailValid] = useState(true);
  const [passwordStrength, setPasswordStrength] = useState({
    isValid: false,
    hasMinLength: false,
    hasUpperCase: false,
    hasLowerCase: false,
    hasNumber: false
  });
  const [nameValid, setNameValid] = useState(true);

  useEffect(() => {
    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      setEmailValid(emailRegex.test(email));
    } else {
      setEmailValid(true);
    }
  }, [email]);

  useEffect(() => {
    if (displayName) {
      setNameValid(displayName.trim().length >= 2);
    } else {
      setNameValid(true);
    }
  }, [displayName]);

  useEffect(() => {
    if (password) {
      const strength = {
        hasMinLength: password.length >= 6,
        hasUpperCase: /[A-Z]/.test(password),
        hasLowerCase: /[a-z]/.test(password),
        hasNumber: /[0-9]/.test(password)
      };

      strength.isValid = strength.hasMinLength && (
        (strength.hasUpperCase && strength.hasLowerCase) ||
        (strength.hasNumber && (strength.hasUpperCase || strength.hasLowerCase))
      );

      setPasswordStrength(strength);
    } else {
      setPasswordStrength({
        isValid: false,
        hasMinLength: false,
        hasUpperCase: false,
        hasLowerCase: false,
        hasNumber: false
      });
    }
  }, [password]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nameValid) return setError(t('auth.errors.nameTooShort'));
    if (hasProfanity(displayName)) return setError(t('auth.errors.inappropriateName'));
    if (!emailValid) return setError(t('auth.errors.invalidEmail'));
    if (!passwordStrength.isValid) return setError(t('auth.errors.passwordRequirements'));

    try {
      setError('');
      setLoading(true);
      await signup(email, password, displayName);
      navigate(redirectTo);
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        setError(t('auth.errors.emailInUse'));
      } else if (error.code === 'auth/weak-password') {
        setError(t('auth.errors.weakPassword'));
      } else {
        setError(t('auth.errors.createAccountFailed'));
      }
      setLoading(false);
    }
  };

  const handleGoogleRegister = async () => {
    try {
      setGoogleLoading(true);
      setError('');
      await loginWithGoogle();
      navigate(redirectTo);
    } catch (error) {
      if (error.code === 'auth/popup-closed-by-user') {
        setError(t('auth.errors.popupClosed'));
      } else if (error.code === 'auth/account-exists-with-different-credential') {
        setError(t('auth.errors.accountExists'));
      } else {
        setError(t('auth.errors.googleRegisterFailed'));
      }
      setGoogleLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{`${t('auth.register.subtitle')} - Orary`}</title>
        <meta name="description" content="Create your free Orary account to start tracking work shifts and calculating earnings automatically." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <AuthLayout title={t('auth.register.title')} subtitle={t('auth.register.subtitle')}>
      {error && (
        <div className="mb-3 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Google first: one tap, no password to make up (UX-8) */}
      <GoogleAuthButton onClick={handleGoogleRegister} loading={googleLoading}>
        {t('auth.register.registerWithGoogle')}
      </GoogleAuthButton>

      <AuthDivider label={t('auth.orWithEmail')} />

      <form onSubmit={handleSubmit} className="space-y-3 mb-4">
        <div>
          <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 mb-1">
            {t('auth.register.name')}
          </label>
          <input
            id="displayName"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-offset-0 transition-colors ${
              !nameValid && displayName ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder={t('auth.register.namePlaceholder')}
            required
          />
          {!nameValid && displayName && (
            <p className="mt-1 text-xs text-red-500">{t('auth.register.passwordRequirements.minLength')}</p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            {t('auth.register.email')}
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-offset-0 transition-colors ${
              !emailValid && email ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder={t('auth.register.emailPlaceholder')}
            required
          />
          {!emailValid && email && (
            <p className="mt-1 text-xs text-red-500">{t('auth.errors.invalidEmail')}</p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
            {t('auth.register.password')}
          </label>
          <PasswordInput
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            invalid={Boolean(password) && !passwordStrength.isValid}
            placeholder={t('auth.register.passwordPlaceholder')}
            autoComplete="new-password"
            required
            minLength={6}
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
        </div>

        <Button
          type="submit"
          disabled={loading || !emailValid || !passwordStrength.isValid || !nameValid}
          loading={loading}
          className="w-full"
        >
          {t('auth.register.register')}
        </Button>
      </form>

      <div className="text-center">
        <p className="text-gray-600 text-sm mb-1">{t('auth.register.haveAccount')}</p>
        <Link to="/login" className="text-pink-600 hover:text-pink-800 font-bold text-sm">
          {t('auth.register.signInHere')}
        </Link>
      </div>
    </AuthLayout>
    </>
  );
};

export default Register;
