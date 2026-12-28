// src/components/modals/liveMode/LiveModeStartModal/index.jsx
// Modal to start a new Live Mode session.
// What can be tapped is solid white or underlined; everything else is plain
// text on the gradient, so the two are never confused.

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Play, Briefcase, AlertCircle, Check, Crown, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../ui/Button';
import LiveModalShell from '../shared/LiveModalShell';
import LiveModalButton from '../shared/LiveModalButton';
import { useThemeColors } from '../../../../hooks/useThemeColors';
import { useDataContext } from '../../../../contexts/DataContext';
import { useLiveMode } from '../../../../hooks/useLiveMode';
import { PREMIUM_COLORS } from '../../../../contexts/PremiumContext';
import { formatCurrencyExact } from '../../../../utils/currency';
import { userErrorMessage } from '../../../../utils/userError';
import { LIVE_ALREADY_ACTIVE } from '../../../../services/liveSessionService';

const RATE_KEYS = ['day', 'afternoon', 'night'];

const WorkOption = ({ work, selected, onSelect, accent }) => (
  <button
    type="button"
    role="radio"
    aria-checked={selected}
    onClick={onSelect}
    className={`flex w-full items-center gap-3 rounded-xl bg-white p-3 text-left shadow-md transition active:scale-[0.99] ${
      selected ? '' : 'opacity-90 hover:opacity-100'
    }`}
  >
    <span
      className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border-2 ${selected ? '' : 'border-slate-400'}`}
      style={selected ? { backgroundColor: accent, borderColor: accent } : undefined}
      aria-hidden="true"
    >
      {selected && <Check size={14} strokeWidth={3} className="text-white" />}
    </span>
    <span className="min-w-0 flex-1 truncate font-semibold text-slate-900">{work.name}</span>
    {work.rates?.day > 0 && (
      <span className="flex-shrink-0 text-sm tabular-nums text-slate-600">{formatCurrencyExact(work.rates.day)}/h</span>
    )}
  </button>
);

const LiveModeStartModal = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const navigate = useNavigate();
  const { works } = useDataContext();
  const { startSession, isActive, loading, error, liveModeUsage, liveModeLimit, refreshLiveModeUsage } = useLiveMode();

  const [pickedWorkId, setPickedWorkId] = useState('');
  const [localError, setLocalError] = useState(null);

  // Refresh premium status from Firestore each time the modal opens,
  // so Stripe webhook renewals are reflected without requiring a full reload.
  useEffect(() => {
    if (isOpen) refreshLiveModeUsage();
  }, [isOpen, refreshLiveModeUsage]);

  const isPremium = liveModeUsage?.isPremium || false;
  const remaining = liveModeUsage?.remaining ?? liveModeLimit;
  const limitReached = !isPremium && remaining <= 0;

  // Only hourly jobs (not delivery)
  const regularWorks = useMemo(
    () => (works || []).filter((w) => w.type === 'regular' && w.active !== false),
    [works]
  );
  // With a single job there is nothing to choose
  const selectedWorkId = pickedWorkId || (regularWorks.length === 1 ? regularWorks[0].id : '');
  const selectedWork = regularWorks.find((w) => w.id === selectedWorkId);
  const selectedRates = RATE_KEYS.filter((key) => selectedWork?.rates?.[key]);

  const handleClose = useCallback(() => {
    setPickedWorkId('');
    setLocalError(null);
    onClose();
  }, [onClose]);

  const goPremium = () => {
    handleClose();
    navigate('/premium');
  };

  const handleStart = async () => {
    if (!selectedWorkId) {
      setLocalError(t('modals.selectWorkFirst'));
      return;
    }
    if (isActive) {
      setLocalError(t('modals.activeSession'));
      return;
    }
    try {
      setLocalError(null);
      await startSession(selectedWorkId);
      handleClose();
    } catch (err) {
      // If the session already exists, just close — the LiveModeCard will
      // reflect the active state. No need to surface this to the user.
      if (err.code === LIVE_ALREADY_ACTIVE) {
        handleClose();
        return;
      }
      setLocalError(userErrorMessage(err, t));
    }
  };

  if (!isOpen) return null;

  const displayError = localError || error;

  return (
    <LiveModalShell
      title={t('calendar.startTracking')}
      subtitle={t('calendar.selectWorkDesc')}
      onClose={handleClose}
      footer={(
        <div className="flex gap-3">
          <LiveModalButton variant="secondary" onClick={handleClose} className="flex-1">
            {t('calendar.cancel')}
          </LiveModalButton>
          <LiveModalButton
            onClick={handleStart}
            loading={loading}
            loadingText={t('calendar.starting')}
            disabled={!selectedWorkId || isActive || loading || limitReached}
            className="flex-1"
            icon={Play}
          >
            {t('calendar.startLive')}
          </LiveModalButton>
        </div>
      )}
    >
      <div className="space-y-5">
        {displayError && !isActive && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-white p-3 text-sm font-medium text-red-700">
            <AlertCircle size={18} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
            {displayError}
          </p>
        )}

        {regularWorks.length === 0 ? (
          <div className="py-6 text-center text-white">
            <Briefcase size={36} className="mx-auto mb-3" aria-hidden="true" />
            <p className="font-medium">{t('calendar.noWorksAvailable')}</p>
            <p className="mt-1 text-sm text-white/90">{t('calendar.createWorkFirst')}</p>
          </div>
        ) : (
          <div>
            <p id="live-work-label" className="mb-2 text-sm font-medium text-white">{t('calendar.selectWork')}</p>
            <div role="radiogroup" aria-labelledby="live-work-label" className="space-y-2">
              {regularWorks.map((work) => (
                <WorkOption
                  key={work.id}
                  work={work}
                  selected={selectedWorkId === work.id}
                  onSelect={() => { setPickedWorkId(work.id); setLocalError(null); }}
                  accent={colors.primaryStrong}
                />
              ))}
            </div>
            {selectedRates.length > 1 && (
              <p className="mt-3 text-sm text-white">
                {selectedRates.map((key) => `${t(`common.${key}`)} ${formatCurrencyExact(selectedWork.rates[key])}`).join(' · ')}
              </p>
            )}
          </div>
        )}

        {!isPremium && !limitReached && (
          <div className="text-sm text-white">
            <p className="flex items-center gap-2">
              <Crown size={16} style={{ color: PREMIUM_COLORS.gold }} aria-hidden="true" />
              <span>
                <strong>{remaining}</strong> {remaining === 1 ? t('calendar.sessionsRemaining') : t('calendar.sessionsRemaining_plural')}
              </span>
            </p>
            <button
              type="button"
              onClick={goPremium}
              className="mt-1 inline-flex min-h-[2.75rem] items-center gap-1.5 text-left font-semibold underline decoration-white/60 underline-offset-4 hover:decoration-white"
            >
              {t('calendar.freeTrial')}
              <ArrowRight size={14} className="flex-shrink-0" aria-hidden="true" />
            </button>
          </div>
        )}

        {limitReached && (
          <div className="text-white">
            <p className="flex items-center gap-2 font-semibold">
              <Crown size={18} style={{ color: PREMIUM_COLORS.gold }} aria-hidden="true" />
              {t('calendar.monthlyLimit')}
            </p>
            <p className="mb-3 mt-1 text-sm text-white/90" dangerouslySetInnerHTML={{ __html: t('calendar.startFreeTrial') }} />
            <Button variant="premium" onClick={goPremium} className="w-full" icon={ArrowRight} iconPosition="right">
              {t('calendar.startFreeTrialButton')}
            </Button>
          </div>
        )}
      </div>
    </LiveModalShell>
  );
};

export default LiveModeStartModal;
