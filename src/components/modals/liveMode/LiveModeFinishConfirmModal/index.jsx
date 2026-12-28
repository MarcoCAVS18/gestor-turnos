// src/components/modals/liveMode/LiveModeFinishConfirmModal/index.jsx
// Confirm finishing a Live Mode session: what will be saved, and whether to
// take the unpaid smoko off. Opens over LiveModeActiveModal.

import React, { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import LiveModalShell from '../shared/LiveModalShell';
import LiveModalButton from '../shared/LiveModalButton';
import Switch from '../../../ui/Switch';
import { MIN_SAVED_SHIFT_MS } from '../../../../contexts/LiveModeContext';

const SummaryLine = ({ label, children }) => (
  <div className="flex items-baseline justify-between gap-4 py-3">
    <dt className="text-sm">{label}</dt>
    <dd className="min-w-0 break-words text-right font-semibold tabular-nums">{children}</dd>
  </div>
);

const LiveModeFinishConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  loading = false,
  sessionData = {},
}) => {
  const { t } = useTranslation();
  const smokoId = useId();

  // Under a minute nothing is saved (see MIN_SAVED_SHIFT_MS in LiveModeContext)
  const tooShort = typeof sessionData.elapsedTime === 'number' && sessionData.elapsedTime < MIN_SAVED_SHIFT_MS;

  const {
    time = '00:00:00',
    earnings = '$0.00',
    workName = t('common.work'),
    shouldOfferSmoko = false,
    smokoMinutes = 30,
  } = sessionData;

  // State for smoko deduction toggle
  const [deductSmoko, setDeductSmoko] = useState(shouldOfferSmoko);

  if (!isOpen) return null;

  return (
    <LiveModalShell
      onTop
      busy={loading}
      title={t('shifts.finishLiveShift')}
      subtitle={tooShort ? t('liveMode.tooShort') : t('shifts.finishShiftDesc')}
      onClose={onClose}
      footer={(
        <div className="flex gap-3">
          <LiveModalButton variant="secondary" onClick={onClose} disabled={loading} className="flex-1">
            {t('common.cancel')}
          </LiveModalButton>
          <LiveModalButton
            onClick={() => onConfirm(shouldOfferSmoko && deductSmoko)}
            loading={loading}
            loadingText={t('common.saving')}
            disabled={loading}
            className="flex-1"
            icon={tooShort ? undefined : Check}
          >
            {tooShort ? t('liveMode.discardShort') : t('common.finish')}
          </LiveModalButton>
        </div>
      )}
    >
      <dl className="divide-y divide-white/30 border-y border-white/30 text-white">
        <SummaryLine label={t('common.work')}>{workName}</SummaryLine>
        <SummaryLine label={t('common.duration')}>{time}</SummaryLine>
        <SummaryLine label={t('shifts.estimatedEarnings')}><span className="text-2xl font-bold">{earnings}</span></SummaryLine>
      </dl>

      {!tooShort && (
        <>
          {/* White because it can be tapped, and so the switch shows: its "on"
              colour is the accent, the same as the dialog's background */}
          {shouldOfferSmoko && (
            <label htmlFor={smokoId} className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-md">
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-slate-900">{t('shifts.deductSmoko')}</span>
                <span className="block text-xs text-slate-600">
                  {t('shifts.noBreaks')} ({t('shifts.smokoDeduct', { minutes: smokoMinutes })})
                </span>
              </span>
              <Switch id={smokoId} checked={deductSmoko} onChange={setDeductSmoko} label={t('shifts.deductSmoko')} />
            </label>
          )}
          <p className="mt-4 text-sm text-white" aria-live="polite">
            {t('shifts.liveShiftNote')}
            {deductSmoko && shouldOfferSmoko && ` ${t('shifts.smokoWillDeduct', { minutes: smokoMinutes })}`}
          </p>
        </>
      )}
    </LiveModalShell>
  );
};

export default LiveModeFinishConfirmModal;
