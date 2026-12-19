// src/components/layout/ProtectedLayout/ProtectedLayout.jsx

import React, { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { useAuth } from '../../../contexts/AuthContext';
import { useConfigContext } from '../../../contexts/ConfigContext';
import { AppProvider } from '../../../contexts/AppContext';
import SplashLoader from '../../other/SplashLoader';
import ShiftReminderSync from '../../native/ShiftReminderSync';

// Animation phases: 1.5s draw + circles + fill ≈ 2.7s. The splash always
// plays it to the end (Marco's call, 2026-12-19: the full logo, then the app),
// and auth, settings and the dashboard chunk load during it, so the wait is
// mostly hidden. If loading takes longer, the splash simply stays.
const MIN_SPLASH_MS = 2800;

// Single gate that covers auth loading, config loading and a minimum display
// time so the GSAP animation completes its first cycle.
const AuthAndConfigGate = ({ children }) => {
  const { currentUser, loading: authLoading, isLocked } = useAuth();
  const { loading: configLoading } = useConfigContext();
  const { pathname, search } = useLocation();
  const [minElapsed, setMinElapsed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMinElapsed(true), MIN_SPLASH_MS);
    return () => clearTimeout(t);
  }, []);

  if (authLoading || configLoading || !minElapsed) {
    if (Capacitor.isNativePlatform()) return null;
    return <SplashLoader />;
  }

  // Come back to the page that was asked for after signing in (e.g. the
  // /works?new=work link in an email), instead of always the dashboard.
  const toLogin = <Navigate to="/login" replace state={{ redirectTo: `${pathname}${search}` }} />;
  if (currentUser && isLocked) return toLogin;
  return currentUser ? children : toLogin;
};

const ProtectedLayout = ({ children }) => {
  return (
    <AppProvider>
      <ShiftReminderSync />
      <AuthAndConfigGate>
        {children}
      </AuthAndConfigGate>
    </AppProvider>
  );
};

export default ProtectedLayout;
