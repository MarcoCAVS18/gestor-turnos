// src/components/modals/liveMode/LiveModeActiveModal/index.jsx
// The running Live Mode session: the clock, what it has earned so far and the
// rate being paid right now, with pause, finish and hide.

import React, { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Pause, Square } from 'lucide-react';
import { useLiveMode } from '../../../../hooks/useLiveMode';
import { useConfigContext } from '../../../../contexts/ConfigContext';
import LiveModalShell from '../shared/LiveModalShell';
import LiveModalButton from '../shared/LiveModalButton';
import LiveModalTextButton from '../shared/LiveModalTextButton';
import LiveModeFinishConfirmModal from '../LiveModeFinishConfirmModal';
import logger from '../../../../utils/logger';
import AnimatedNumber, { AnimatedClock } from '../../../ui/AnimatedNumber';
import { formatCurrencyExact } from '../../../../utils/currency';

const RATE_LABELS = {
  day: 'common.day',
  afternoon: 'common.afternoon',
  night: 'common.night',
  saturday: 'common.saturday',
  sunday: 'common.sunday',
  holiday: 'shifts.holiday',
};

const StatusBadge = ({ isPaused }) => {
  const { t } = useTranslation();
  return (
    <>
      {isPaused
        ? <Pause size={12} aria-hidden="true" />
        : <span className="h-2 w-2 rounded-full bg-white motion-safe:animate-pulse" aria-hidden="true" />}
      <span>{isPaused ? t('calendar.paused') : t('calendar.liveActive')}</span>
    </>
  );
};

const LiveModeActiveModal = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const { smokoEnabled, smokoMinutes } = useConfigContext();
  const {
    isPaused,
    formattedTime,
    formattedEarnings,
    currentEarnings,
    currentRate,
    rateType,
    selectedWork,
    loading,
    liveSession,
    elapsedTime,
    pauseSession,
    resumeSession,
    finishSession,
  } = useLiveMode();

  const [showFinishConfirm, setShowFinishConfirm] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  // Frozen data when finish modal opens
  const [frozenSessionData, setFrozenSessionData] = useState(null);

  const handlePauseResume = async () => {
    setActionLoading('pause');
    try {
      if (isPaused) {
        await resumeSession();
      } else {
        await pauseSession();
      }
    } catch (err) {
      logger.error('Error toggling pause:', err);
    } finally {
      setActionLoading(null);
    }
  };

  // Check if user had any pauses during the session
  const hadPauses = (liveSession?.totalPauseDuration || 0) > 0;

  // Should show smoko option: smoko enabled AND no pauses during session
  const shouldOfferSmoko = smokoEnabled && !hadPauses;

  const handleFinish = useCallback(() => {
    // Freeze the current session data when opening finish modal
    setFrozenSessionData({
      time: formattedTime.formatted,
      earnings: formattedEarnings,
      workName: selectedWork?.name,
      elapsedTime: elapsedTime,
      hadPauses: hadPauses,
      shouldOfferSmoko: shouldOfferSmoko,
      smokoMinutes: smokoMinutes,
    });
    setShowFinishConfirm(true);
  }, [formattedTime.formatted, formattedEarnings, selectedWork?.name, elapsedTime, hadPauses, shouldOfferSmoko, smokoMinutes]);

  const handleConfirmFinish = async (deductSmoko = false) => {
    setActionLoading('finish');
    try {
      await finishSession(deductSmoko ? smokoMinutes : 0);
      setShowFinishConfirm(false);
      setFrozenSessionData(null);
      onClose();
    } catch (err) {
      logger.error('Error finishing session:', err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleCloseFinishModal = () => {
    setShowFinishConfirm(false);
    setFrozenSessionData(null);
  };

  if (!isOpen) return null;

  const busy = loading || actionLoading !== null;

  return (
    <>
      <LiveModalShell
        title={selectedWork?.name || t('common.work')}
        badge={<StatusBadge isPaused={isPaused} />}
        onClose={onClose}
        footer={(
          <div className="space-y-3">
            <LiveModalButton
              onClick={handlePauseResume}
              loading={actionLoading === 'pause'}
              loadingText={isPaused ? t('common.resuming') : t('common.pausing')}
              disabled={busy}
              className="w-full"
              icon={isPaused ? Play : Pause}
            >
              {isPaused ? t('common.resume') : t('common.pause')}
            </LiveModalButton>
            <LiveModalButton variant="secondary" onClick={handleFinish} disabled={busy} className="w-full" icon={Square}>
              {t('common.finish')}
            </LiveModalButton>
            <LiveModalTextButton onClick={onClose} disabled={busy}>{t('common.hide')}</LiveModalTextButton>
          </div>
        )}
      >
        {/* Monospace: Poppins digits have different widths and the clock would shake */}
        <p className="py-6 text-center font-mono text-5xl font-bold tracking-tight text-white sm:text-7xl">
          <AnimatedClock time={formattedTime} />
        </p>
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-t border-white/30 pt-4 text-white">
          <p className="text-3xl font-bold tabular-nums">
            <AnimatedNumber value={currentEarnings} format="currencyExact" continuous />
          </p>
          <p className="pb-1 text-sm">
            {t(RATE_LABELS[rateType] || RATE_LABELS.day)}{' '}
            <strong className="tabular-nums">{formatCurrencyExact(currentRate)}/{t('common.perHour')}</strong>
          </p>
        </div>
      </LiveModalShell>

      {/* Finish Confirmation Modal */}
      <LiveModeFinishConfirmModal
        isOpen={showFinishConfirm}
        onClose={handleCloseFinishModal}
        onConfirm={handleConfirmFinish}
        loading={actionLoading === 'finish'}
        sessionData={frozenSessionData || {
          time: formattedTime.formatted,
          earnings: formattedEarnings,
          workName: selectedWork?.name,
        }}
      />
    </>
  );
};

export default LiveModeActiveModal;
