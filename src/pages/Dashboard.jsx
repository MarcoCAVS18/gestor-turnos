// src/pages/Dashboard.jsx

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, LayoutGrid } from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import PageHeader from '../components/layout/PageHeader';
import { useDashboardStats } from '../hooks/useDashboardStats';
import { useApp } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';
import { useConfigContext } from '../contexts/ConfigContext';
import { exportReport, preloadExportResources } from '../services/export';
import Loader from '../components/other/Loader';
import TotalEarnedCard from '../components/dashboard/TotalEarnedCard';
import QuickStatsGrid from '../components/dashboard/QuickStatsGrid';
import ThisWeekSummaryCard from '../components/dashboard/ThisWeekSummaryCard';
import RecentActivityCard from '../components/dashboard/RecentActivityCard';
import TopWorkCard from '../components/dashboard/TopWorkCard';
import FavoriteWorksCard from '../components/dashboard/FavoriteWorksCard';
import ProjectionCard from '../components/dashboard/ProjectionCard';
import TodayCard from '../components/dashboard/TodayCard';
import CollapsibleSection from '../components/ui/CollapsibleSection';
import ExportReportCard from '../components/dashboard/ExportReportCard';
import NovedadesCard from '../components/dashboard/NovedadesCard';
import FooterSection from '../components/settings/FooterSection';

import LiveModeCard from '../components/dashboard/LiveModeCard';
import SuggestedActionCard from '../components/dashboard/SuggestedActionCard';
import DemoModal from '../components/demos/DemoModal';

import Flex from '../components/ui/Flex';
import { useLiveModeLauncher } from '../hooks/useLiveModeLauncher';
import { useLiveMode } from '../hooks/useLiveMode';
import logger from '../utils/logger';
import Australia88Ticker from '../components/australia88/Australia88Ticker';

const REVIEW_CARD_DISMISSED_KEY = 'orary_review_card_dismissed';
const REVIEW_CARD_MIN_SHIFTS = 10;

const Dashboard = () => {
  const { t } = useTranslation();
  const { loading, calculatePayment, shiftRanges, settings, isPremium, premium } = useApp();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { requestAustraliaGeodetection } = useConfigContext() || {};
  const stats = useDashboardStats();
  const { openLiveMode: handleOpenLiveMode, showActiveLiveMode: handleShowActiveLiveMode, liveModeModals } = useLiveModeLauncher();

  const { isActive: isLiveActive } = useLiveMode();
  const { openNewShiftModal, openNewWorkModal } = useOutletContext() || {};

  // Review card: only once the user has some history, and gone for good once closed
  const [showSuggestion, setShowSuggestion] = useState(() => {
    try { return localStorage.getItem(REVIEW_CARD_DISMISSED_KEY) !== '1'; } catch { return true; }
  });
  const dismissSuggestion = () => {
    setShowSuggestion(false);
    try { localStorage.setItem(REVIEW_CARD_DISMISSED_KEY, '1'); } catch { /* private mode */ }
  };

  // Preload export resources when component mounts
  useEffect(() => {
    preloadExportResources().catch(err => {
      logger.warn('Could not preload export resources:', err);
    });
  }, []);

  const handleExport = async (format) => {
    try {
      // Prepare export options
      const exportOptions = {
        shiftRanges,
        userSettings: settings,
        deliveryShifts: stats.allShifts?.filter(s => s.type === 'delivery') || [],
        deliveryWorks: stats.allWorks?.filter(w => w.type === 'delivery') || [],
        userInfo: {
          name: currentUser?.displayName || currentUser?.email || 'User',
          isPremium,
          premiumSince: premium?.subscription?.startDate || null
        }
      };

      // Export using new professional system
      await exportReport(
        format,
        stats,
        stats.allShifts || [],
        stats.allWorks || [],
        calculatePayment,
        exportOptions
      );
    } catch (error) {
      logger.error('Export error:', error);
      // Export error - silently handled in UI
    }
  };

  if (loading) {
    return (
      <Flex variant="center" className="h-screen">
        <Loader />
      </Flex>
    );
  }

  const headerVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
  };

  return (
    <div className="px-4 py-6 space-y-6">
      <Helmet>
        <title>{`${t('nav.dashboard')} - Orary`}</title>
        <meta name="description" content="View your shift summary, earnings overview, and quick stats at a glance." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      {/* Australia 88 — scrolling ticker, only visible when AU mode is active */}
      <Australia88Ticker />

      <PageHeader
        title={t('nav.dashboard')}
        subtitle={t('dashboard.subtitle')}
        icon={LayoutDashboard}
      />

      {/*
        Order (UX-3): what's next → this week → visa → recent activity. Totals,
        projection, export and news live in a folded section below.
          lg: ┌──────────── Today (3) ────────────┬──── This week (2) ────┐
              ├──────────── Visa / works (3) ─────┼──── Recent (2) ───────┤
              └──────────── More (folded, full width) ────────────────────┘
      */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 lg:gap-6">
        <motion.div className="lg:col-span-3" variants={headerVariants} initial="hidden" animate="visible">
          {isLiveActive ? (
            <LiveModeCard onClick={handleOpenLiveMode} onShowActive={handleShowActiveLiveMode} className="h-full" />
          ) : (
            <TodayCard
              nextShift={stats.nextShift}
              works={stats.allWorks}
              formatDate={stats.formatDate}
              hasWorks={(stats.allWorks || []).length > 0}
              onStartLive={handleOpenLiveMode}
              onNewShift={openNewShiftModal}
              onNewWork={openNewWorkModal}
              className="h-full"
            />
          )}
        </motion.div>

        <div className="lg:col-span-2">
          <ThisWeekSummaryCard stats={stats} className="h-full" />
        </div>

        <div className="lg:col-span-3">
          <FavoriteWorksCard favoriteWorks={stats.favoriteWorks} />
        </div>

        <div className="lg:col-span-2">
          <RecentActivityCard
            stats={stats}
            allWorks={stats.allWorks}
            allShifts={stats.allShifts}
            calculatePayment={calculatePayment}
          />
        </div>

        <CollapsibleSection
          className="lg:col-span-5"
          title={t('dashboard.more.title')}
          summary={t('dashboard.more.summary')}
          icon={LayoutGrid}
          storageKey="orary_dashboard_more_open"
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
            <div className="lg:col-span-2">
              <QuickStatsGrid stats={stats} allShifts={stats.allShifts} allWorks={stats.allWorks} className="h-full" />
            </div>
            <TotalEarnedCard totalEarned={stats.totalEarned} className="h-full" />
            <ProjectionCard
              monthlyProjection={stats.monthlyProjection}
              projectedHours={stats.monthlyHoursProjection}
              hasLoggedShifts={(stats.totalShifts || 0) > 0}
            />
            <TopWorkCard mostProfitableWork={stats.mostProfitableWork} />
            <ExportReportCard onExport={handleExport} />
            <NovedadesCard className="lg:col-span-3" />
          </div>
        </CollapsibleSection>

        <AnimatePresence>
          {showSuggestion && (stats.totalShifts || 0) >= REVIEW_CARD_MIN_SHIFTS && (
            <motion.div
              className="lg:col-span-5"
              initial={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              <SuggestedActionCard onClose={dismissSuggestion} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Flex variant="end">
        <FooterSection />
      </Flex>

      {/* Welcome Demo — shown once after first login. Triggers the (silent,
          permission-gated) holiday-country geodetection right after onboarding,
          before the user lands on Settings to review/confirm it. */}
      <DemoModal onComplete={() => { requestAustraliaGeodetection?.(); navigate('/settings'); }} />

      {/* Live Mode Modals */}
      {liveModeModals}
    </div>
  );
};

export default Dashboard;
