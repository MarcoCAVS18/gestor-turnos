// src/pages/auth/Login.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { Fingerprint } from 'lucide-react';
import { isBiometricAvailable, getStoredBiometricUid, verifyBiometric } from '../../services/biometricService';
import Button from '../../components/ui/Button';
import AuthLayout from '../../components/layout/AuthLayout';
import GoogleAuthButton from '../../components/auth/GoogleAuthButton';
import AuthDivider from '../../components/auth/AuthDivider';
import PasswordInput from '../../components/auth/PasswordInput';
import AuthField, { authInputClass } from '../../components/auth/AuthField';
import logger from '../../utils/logger';

const Login = () => {
  const { t } = useTranslation();
  const { login, loginWithGoogle, currentUser, unlockApp, isLocked } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [biometricLoading, setBiometricLoading] = useState(false);

  const [showBiometric] = useState(() => isBiometricAvailable());
  const [biometricUid] = useState(() => getStoredBiometricUid());

  const redirectTo = location.state?.redirectTo || '/dashboard';
  const wasAlreadyLoggedIn = useRef(currentUser != null);

  useEffect(() => {
    if (!wasAlreadyLoggedIn.current && currentUser && !isLocked) {
      navigate(redirectTo, { replace: true });
    }
  }, [currentUser, isLocked, navigate, redirectTo]);

  useEffect(() => {
    if (location.state && location.state.emailSent) {
      setSuccessMessage(t('auth.login.recoverySent'));
      setEmail(location.state.email || '');

      const timer = setTimeout(() => {
        setSuccessMessage('');
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [location, t]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return setError(t('auth.errors.emailPasswordRequired'));
    }

    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate(redirectTo);
    } catch (err) {
      setError(t('auth.errors.wrongPassword'));
      setLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    setBiometricLoading(true);
    setError('');
    try {
      await verifyBiometric(biometricUid);
      if (!currentUser) {
        setError(t('auth.errors.sessionExpired'));
        setBiometricLoading(false);
        return;
      }
      unlockApp();
      navigate('/dashboard');
    } catch {
      setError(t('auth.errors.biometricFailed'));
      setBiometricLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError('');
    const safetyTimer = setTimeout(() => setGoogleLoading(false), 30000);
    try {
      await loginWithGoogle();
      navigate(redirectTo);
    } catch (err) {
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        setError(t('auth.errors.popupClosed'));
      } else if (err.code === 'auth/popup-blocked') {
        setError(t('auth.errors.popupBlocked'));
      } else {
        setError(t('auth.errors.googleSignInFailed'));
      }
      logger.error('Google login error:', err);
    } finally {
      clearTimeout(safetyTimer);
      setGoogleLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{`${t('landing.signIn')} - Orary`}</title>
        <meta name="description" content="Sign in to your Orary account to track your work shifts and earnings." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <AuthLayout title={t('auth.login.title')} subtitle={t('auth.login.subtitle')}>
        {error && (
          <div className="mb-3 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-3 p-3 bg-green-100 text-green-700 rounded-lg text-sm">
            {successMessage}
          </div>
        )}

        <GoogleAuthButton onClick={handleGoogleLogin} loading={googleLoading}>
          {t('auth.login.continueWithGoogle')}
        </GoogleAuthButton>

        <AuthDivider label={t('auth.orWithEmail')} />

        <form onSubmit={handleLogin}>
          <AuthField id="email" label={t('auth.login.email')} className="mb-3">
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={authInputClass()}
              placeholder={t('auth.login.emailPlaceholder')}
              autoComplete="email"
              required
            />
          </AuthField>

          <AuthField id="password" label={t('auth.login.password')} className="mb-1.5">
            <PasswordInput
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('auth.login.passwordPlaceholder')}
              autoComplete="current-password"
              required
            />
          </AuthField>

          <div className="mb-3 text-right">
            <button
              type="button"
              onClick={() => navigate('/forgot-password', { state: { email } })}
              className="text-sm text-pink-600 hover:text-pink-800"
            >
              {t('auth.login.forgotPassword')}
            </button>
          </div>

          <Button type="submit" loading={loading} className="w-full mb-3">
            {t('auth.login.continue')}
          </Button>
        </form>

        {showBiometric && (
          <Button
            onClick={handleBiometricLogin}
            loading={biometricLoading}
            variant="secondary"
            className="w-full mb-3"
            icon={Fingerprint}
            iconPosition="left"
          >
            {t('auth.login.continueWithBiometric')}
          </Button>
        )}

        <div className="text-center">
          <p className="text-gray-600 text-sm mb-1">{t('auth.login.noAccount')}</p>
          <button
            onClick={() => navigate('/register', { state: redirectTo ? { redirectTo } : undefined })}
            className="text-pink-600 hover:text-pink-800 font-bold text-sm"
          >
            {t('auth.login.registerHere')}
          </button>
        </div>
      </AuthLayout>
    </>
  );
};

export default Login;
