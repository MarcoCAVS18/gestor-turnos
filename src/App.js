// src/App.js

import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate, useLocation } from 'react-router-dom';
import {
  scheduleReengagementNotifications,
  cancelReengagementNotifications,
} from './services/native/nativeNotifications';
import { AppProvider } from './contexts/AppContext';
import ProtectedLayout from './components/layout/ProtectedLayout/ProtectedLayout';
import { useAuth } from './contexts/AuthContext';
import SplashLoader from './components/other/SplashLoader';
import useModalManager from './hooks/useModalManager';
import './styles/animation.css';

import ScrollToTop from './components/layout/ScrollToTop/index.jsx';
import CookieConsent from './components/ui/CookieConsent';
import OfflineBanner from './components/ui/OfflineBanner';
import UpdateBanner from './components/ui/UpdateBanner';
import NativeSplash from './components/native/NativeSplash';
import Header from './components/layout/Header';
import Navigation from './components/layout/Navigation';
import NoticesPanel from './components/notices/NoticesPanel';
import { NoticesProvider } from './contexts/NoticesContext';
import { usePremium } from './contexts/PremiumContext';
import { hasSessionHint, endBootSplash } from './utils/sessionHint';
import lazyWithPreload from './utils/lazyWithPreload';
import { ensureAppCheck, isContentPage } from './services/firebase';

// Landing — eager: it's the first page PageSpeed and most visitors see
import Landing from './pages/Landing';

// Everything else — lazy: only loaded when the user navigates to that route
const Login           = lazyWithPreload(() => import('./pages/auth/Login'));
const Register        = lazyWithPreload(() => import('./pages/auth/Register'));
const ForgotPassword  = lazyWithPreload(() => import('./pages/auth/ForgotPassword'));
const ResetPassword   = lazyWithPreload(() => import('./pages/auth/ResetPassword'));
const VerifyEmail     = lazyWithPreload(() => import('./pages/auth/VerifyEmail'));

const Australia88     = lazyWithPreload(() => import('./pages/Australia88'));
const FAQ             = lazyWithPreload(() => import('./pages/FAQ'));
const Blog            = lazyWithPreload(() => import('./pages/Blog'));
const BlogPost        = lazyWithPreload(() => import('./pages/BlogPost'));

const PrivacyPolicy   = lazyWithPreload(() => import('./pages/legal/PrivacyPolicy'));
const TermsOfService  = lazyWithPreload(() => import('./pages/legal/TermsOfService'));
const DeleteAccount   = lazyWithPreload(() => import('./pages/legal/DeleteAccount'));
const ClearEverything = lazyWithPreload(() => import('./pages/legal/ClearEverything'));

const NotFound        = lazyWithPreload(() => import('./pages/NotFound'));
const ServerError     = lazyWithPreload(() => import('./pages/ServerError'));

// Modals — lazy: only loaded when user opens them for the first time
const WorkModal       = lazy(() => import('./components/modals/work/WorkModal'));
const ShiftModal      = lazy(() => import('./components/modals/shift/ShiftModal'));
const PremiumModal    = lazy(() => import('./components/modals/premium/PremiumModal'));
const LiveModeForgottenModal = lazy(() => import('./components/modals/liveMode/LiveModeForgottenModal'));

// Protected pages
const Dashboard       = lazyWithPreload(() => import('./pages/Dashboard'));
// Returning users land on the dashboard: fetch its chunk while Firebase is
// still restoring the session, instead of after.
if (hasSessionHint()) Dashboard.preload();
const Works           = lazyWithPreload(() => import('./pages/Works'));
const Shifts          = lazyWithPreload(() => import('./pages/Shifts'));
const StatisticsWeekly   = lazyWithPreload(() => import('./pages/StatisticsWeekly'));
const StatisticsHours    = lazyWithPreload(() => import('./pages/StatisticsHours'));
const StatisticsMonthly  = lazyWithPreload(() => import('./pages/StatisticsMonthly'));
const StatisticsPayslips = lazyWithPreload(() => import('./pages/StatisticsPayslips'));
const StatisticsPayslipsCalculations = lazyWithPreload(() => import('./pages/StatisticsPayslipsCalculations'));
const StatisticsDelivery = lazyWithPreload(() => import('./pages/StatisticsDelivery'));
const StatisticsAustralia88 = lazyWithPreload(() => import('./pages/StatisticsAustralia88'));
const CalendarView    = lazyWithPreload(() => import('./pages/CalendarView'));
const Settings        = lazyWithPreload(() => import('./pages/Settings'));
const Admin           = lazyWithPreload(() => import('./pages/Admin'));
const Integrations    = lazyWithPreload(() => import('./pages/Integrations'));
const SharedWork      = lazyWithPreload(() => import('./pages/SharedWork'));
const Premium         = lazyWithPreload(() => import('./pages/Premium'));
const About           = lazyWithPreload(() => import('./pages/About'));
const Support         = lazyWithPreload(() => import('./pages/Support'));
const More            = lazyWithPreload(() => import('./pages/More'));

// Page for a path, so its code can load before or during startup (see
// utils/lazyWithPreload). index.js waits for public pages, which are shown
// over their pre-rendered HTML; app pages load while the splash plays.
const PAGES = [
  [/^\/login$/, Login, true],
  [/^\/register$/, Register, true],
  [/^\/forgot-password$/, ForgotPassword, true],
  [/^\/reset-password$/, ResetPassword, true],
  [/^\/verify-email$/, VerifyEmail, true],
  [/^\/privacy$/, PrivacyPolicy, true],
  [/^\/terms$/, TermsOfService, true],
  [/^\/australia-88$/, Australia88, true],
  [/^\/faq$/, FAQ, true],
  [/^(\/(es|fr))?\/blog$/, Blog, true],
  [/^(\/(es|fr))?\/blog\/[^/]+$/, BlogPost, true],
  [/^\/error$/, ServerError, true],
  [/^\/share\/[^/]+$/, SharedWork, true],
  [/^\/dashboard$/, Dashboard],
  [/^\/works$/, Works],
  [/^\/shifts$/, Shifts],
  [/^\/statistics(\/weekly)?$/, StatisticsWeekly],
  [/^\/statistics\/hours$/, StatisticsHours],
  [/^\/statistics\/monthly$/, StatisticsMonthly],
  [/^\/statistics\/payslips$/, StatisticsPayslips],
  [/^\/statistics\/payslips\/calculations$/, StatisticsPayslipsCalculations],
  [/^\/statistics\/delivery$/, StatisticsDelivery],
  [/^\/statistics\/australia88$/, StatisticsAustralia88],
  [/^\/calendar$/, CalendarView],
  [/^\/settings$/, Settings],
  [/^\/admin$/, Admin],
  [/^\/integrations$/, Integrations],
  [/^\/premium$/, Premium],
  [/^\/about$/, About],
  [/^\/support$/, Support],
  [/^\/more$/, More],
  [/^\/delete-account$/, DeleteAccount],
  [/^\/clear-everything$/, ClearEverything],
];

/** Starts loading the page for `pathname`; resolves once a public page is ready. */
export const preloadPage = (pathname) => {
  const path = pathname.replace(/\/+$/, '') || '/';
  const match = PAGES.find(([re]) => re.test(path));
  if (!match) return Promise.resolve();
  const loading = match[1].preload();
  return match[2] ? loading : Promise.resolve();
};

// Starts App Check when leaving the content pages for the app (see
// services/firebase.js). Runs during render, so before the next page's
// effects make their first Firebase call.
const AppCheckOnRoute = () => {
  const { pathname } = useLocation();
  if (!isContentPage(pathname)) ensureAppCheck();
  return null;
};

// Public route that allows access without authentication
const PublicRoute = ({ children }) => {
  const { loading } = useAuth();

  if (loading) {
    return <SplashLoader />;
  }

  return children;
};

// General app layout
function AppLayout() {
  // Re-engagement notifications: every time the authenticated user opens the app,
  // cancel any pending notifications and reschedule them starting from now.
  // This resets the 7-day clock so users only get notifications when truly inactive.
  useEffect(() => {
    const resetNotifications = async () => {
      await cancelReengagementNotifications();
      await scheduleReengagementNotifications(new Date());
    };
    resetNotifications();
  }, []);
  const { isPremiumModalOpen, closePremiumModal } = usePremium();
  const {
    isWorkModalOpen,
    isShiftModalOpen,
    selectedWork,
    selectedShift,
    openNewWorkModal,
    openNewShiftModal,
    openEditWorkModal,
    openEditShiftModal,
    closeWorkModal,
    closeShiftModal,
  } = useModalManager();

  // min-h-dvh (dynamic viewport height) hace que el wrapper se ajuste cuando
  // la URL bar del navegador móvil se oculta. En standalone/PWA dvh = vh, no
  // afecta. Mantengo min-h-screen como fallback para browsers viejos.
  return (
    <NoticesProvider onEditWork={openEditWorkModal} onEditShift={openEditShiftModal}>
    <div className="min-h-screen min-h-dvh bg-gray-100 dark:bg-slate-950 font-poppins transition-colors duration-300 md:flex md:h-screen md:min-h-0">
      <OfflineBanner />

      {/* Header only on mobile */}
      <div className="md:hidden">
        <Header />
      </div>

      {/* Main content — Suspense here so ProtectedLayout's SplashLoader is never inside
          a Suspense boundary and never gets hidden when a lazy page chunk is loading */}
      <main
        data-scroll-root
        className="max-w-md mx-auto px-4 md:max-w-none md:ml-72 md:px-6 md:pb-6 md:flex-1 md:overflow-y-auto md:h-screen"
        style={{ paddingBottom: 'calc(5rem + env(safe-area-inset-bottom))' }}
      >
        <Suspense fallback={null}>
          <Outlet context={{ openEditWorkModal, openEditShiftModal, openNewShiftModal, openNewWorkModal }} />
        </Suspense>
      </main>

      {/* Navigation */}
      <Navigation
        openNewWorkModal={openNewWorkModal}
        openNewShiftModal={openNewShiftModal}
      />

      {/* Modals are lazy — chunk loads on first open, fallback null avoids flash */}
      <Suspense fallback={null}>
        <WorkModal
          isOpen={isWorkModalOpen}
          onClose={closeWorkModal}
          work={selectedWork}
        />
        <ShiftModal
          isOpen={isShiftModalOpen}
          onClose={closeShiftModal}
          shift={selectedShift}
        />
        <PremiumModal
          isOpen={isPremiumModalOpen}
          onClose={closePremiumModal}
        />
        <LiveModeForgottenModal />
      </Suspense>

      <NoticesPanel />
    </div>
    </NoticesProvider>
  );
}

// Main App
function App() {
  // App mounts once auth is known; the splash from public/boot.js ends here.
  useEffect(endBootSplash, []);

  return (
    <>
      <NativeSplash />
      <CookieConsent />
      <UpdateBanner />
      <Router>
      <AppCheckOnRoute />
      <ScrollToTop />
      <Routes>
        {/* Authentication */}
        <Route path="/login" element={<Suspense fallback={<SplashLoader />}><Login /></Suspense>} />
        <Route path="/register" element={<Suspense fallback={<SplashLoader />}><Register /></Suspense>} />
        <Route path="/forgot-password" element={<Suspense fallback={<SplashLoader />}><ForgotPassword /></Suspense>} />
        <Route path="/reset-password" element={<Suspense fallback={<SplashLoader />}><ResetPassword /></Suspense>} />
        <Route path="/verify-email" element={<Suspense fallback={<SplashLoader />}><VerifyEmail /></Suspense>} />


        {/* SPECIAL ROUTE for shared works - PUBLIC ACCESS */}
        <Route
          path="/share/:token"
          element={
            <PublicRoute>
              <AppProvider>
                <div className="min-h-screen bg-gray-100 dark:bg-slate-950 font-poppins transition-colors duration-300">
                  <main className="max-w-md mx-auto">
                    <Suspense fallback={<SplashLoader />}>
                      <SharedWork />
                    </Suspense>
                  </main>
                </div>
              </AppProvider>
            </PublicRoute>
          }
        />

        {/* Public legal pages — no auth required (accessible to Google/crawlers) */}
        <Route path="/privacy" element={<Suspense fallback={<SplashLoader />}><PrivacyPolicy /></Suspense>} />
        <Route path="/terms" element={<Suspense fallback={<SplashLoader />}><TermsOfService /></Suspense>} />

        {/* Public SEO landing pages */}
        <Route path="/australia-88" element={<Suspense fallback={<SplashLoader />}><Australia88 /></Suspense>} />
        <Route path="/faq" element={<Suspense fallback={<SplashLoader />}><FAQ /></Suspense>} />
        <Route path="/blog" element={<Suspense fallback={<SplashLoader />}><Blog /></Suspense>} />
        <Route path="/blog/:slug" element={<Suspense fallback={<SplashLoader />}><BlogPost /></Suspense>} />
        <Route path="/es/blog" element={<Suspense fallback={<SplashLoader />}><Blog lang="es" /></Suspense>} />
        <Route path="/es/blog/:slug" element={<Suspense fallback={<SplashLoader />}><BlogPost lang="es" /></Suspense>} />
        <Route path="/fr/blog" element={<Suspense fallback={<SplashLoader />}><Blog lang="fr" /></Suspense>} />
        <Route path="/fr/blog/:slug" element={<Suspense fallback={<SplashLoader />}><BlogPost lang="fr" /></Suspense>} />

        {/* Protected routes */}
        <Route element={<ProtectedLayout><AppLayout /></ProtectedLayout>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/works" element={<Works />} />
          <Route path="/shifts" element={<Shifts />} />
          {/* /statistics ya no es página: los accesos viven en Más (móvil,
              grupos expandibles) y en el sidebar (desktop). Redirect al semanal. */}
          <Route path="/statistics" element={<Navigate to="/statistics/weekly" replace />} />
          <Route path="/statistics/hours" element={<StatisticsHours />} />
          <Route path="/statistics/weekly" element={<StatisticsWeekly />} />
          <Route path="/statistics/monthly" element={<StatisticsMonthly />} />
          <Route path="/statistics/payslips" element={<StatisticsPayslips />} />
          <Route path="/statistics/payslips/calculations" element={<StatisticsPayslipsCalculations />} />
          <Route path="/statistics/delivery" element={<StatisticsDelivery />} />
          <Route path="/statistics/australia88" element={<StatisticsAustralia88 />} />
          <Route path="/calendar" element={<CalendarView />} />
          <Route path="/more" element={<More />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/integrations" element={<Integrations />} />
          <Route path="/premium" element={<Premium />} />
          <Route path="/about" element={<About />} />
          <Route path="/support" element={<Support />} />
          {/* Legal Pages (also in settings) */}
          <Route path="/delete-account" element={<DeleteAccount />} />
          <Route path="/clear-everything" element={<ClearEverything />} />
        </Route>

        {/* Error Pages */}
        <Route path="/error" element={<Suspense fallback={null}><ServerError /></Suspense>} />

        {/* Landing page — public, replaces old redirect */}
        <Route path="/" element={<Landing />} />
        {/* Localized landings — separate indexable URLs for international SEO */}
        <Route path="/es" element={<Landing lang="es" />} />
        <Route path="/fr" element={<Landing lang="fr" />} />
        <Route
          path="*"
          element={
            <AppProvider>
              <Suspense fallback={null}><NotFound /></Suspense>
            </AppProvider>
          }
        />
      </Routes>
    </Router>
    </>
  );
}

export default App;
