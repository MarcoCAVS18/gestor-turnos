// src/components/modals/liveMode/LiveModeForgottenModal/index.jsx
// Shown when a Live Mode session has been open for FORGOTTEN_SESSION_HOURS:
// asks when the shift really ended and saves it with that end time, instead
// of a 14-24 hour shift. Only the time is asked: the day follows from it (see
// endFromTime). The user can also discard the session or keep it running (the
// prompt then stays hidden until the app is reopened, or opened from the notices).

import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Check } from 'lucide-react';
import LiveModalShell from '../shared/LiveModalShell';
import LiveModalButton from '../shared/LiveModalButton';
import LiveModalTextButton from '../shared/LiveModalTextButton';
import { useThemeColors } from '../../../../hooks/useThemeColors';
import { useLiveModeContext, MAX_SHIFT_MS } from '../../../../contexts/LiveModeContext';
import { formatMinutesToHoursAndMinutes } from '../../../../services/calculationService';
import { calculateElapsedTime } from '../../../../services/liveSessionService';
import { endFromTime, toTimeValue } from '../../../../utils/time';
import { formatCurrencyExact } from '../../../../utils/currency';
import { getLocaleFromI18n } from '../../../../utils/locale';
import { userErrorMessage } from '../../../../utils/userError';

const HOUR_MS = 60 * 60 * 1000;
const TYPICAL_SHIFT_HOURS = 8;
// Every option fits: the prompt only opens after FORGOTTEN_SESSION_HOURS (14)
const DURATIONS = [4, 6, 8, 10, 12];

const toDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value.toDate === 'function') return value.toDate();
  return new Date(value);
};

const Moment = ({ label, time, day }) => (
  <div className="min-w-0">
    <p className="text-xs text-white/90">{label}</p>
    <p className="text-2xl font-bold tabular-nums text-white">{time}</p>
    <p className="text-xs text-white/90">{day}</p>
  </div>
);

const LiveModeForgottenModal = () => {
  const { t, i18n } = useTranslation();
  const colors = useThemeColors();
  const live = useLiveModeContext();
  const { liveSession, isForgotten, selectedWork, finishSession, cancelSession, estimateEarnings, loading, postponedPromptId, setPostponedPromptId } = live || {};
  const [time, setTime] = useState('');
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [error, setError] = useState('');

  const sessionId = liveSession?.id;
  const start = toDate(liveSession?.startedAt);
  const isOpen = !!(isForgotten && sessionId && start && postponedPromptId !== sessionId);

  // Suggest a typical shift each time the prompt opens
  useEffect(() => {
    if (!isOpen) return;
    setTime(toTimeValue(new Date(start.getTime() + TYPICAL_SHIFT_HOURS * HOUR_MS)));
    setConfirmDiscard(false);
    setError('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, sessionId]);

  const keepRunning = useCallback(() => setPostponedPromptId(sessionId), [sessionId, setPostponedPromptId]);

  if (!isOpen) return null;

  const locale = getLocaleFromI18n(i18n.language);
  const dayLabel = (date) => date.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });
  const timeLabel = (date) => date.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' });

  const end = endFromTime(start, time);
  const isValid = !!end && end.getTime() <= Date.now() && end - start <= MAX_SHIFT_MS;
  const worked = isValid
    ? formatMinutesToHoursAndMinutes(Math.round(calculateElapsedTime(liveSession, end) / 60000))
    : null;
  const earnings = isValid ? estimateEarnings(end) : 0;

  const pickTime = (value) => {
    setTime(value);
    setError('');
  };

  const run = async (action) => {
    try {
      await action();
    } catch (err) {
      setError(userErrorMessage(err, t));
    }
  };

  const footer = confirmDiscard ? (
    <div>
      <p className="mb-3 text-sm font-medium text-white">{t('liveMode.forgotten.discardConfirm')}</p>
      <div className="flex gap-3">
        <LiveModalButton variant="secondary" onClick={() => setConfirmDiscard(false)} disabled={loading} className="flex-1">
          {t('common.back')}
        </LiveModalButton>
        <LiveModalButton onClick={() => run(cancelSession)} loading={loading} textColor="#B91C1C" className="flex-1">
          {t('liveMode.forgotten.discardYes')}
        </LiveModalButton>
      </div>
    </div>
  ) : (
    <div className="space-y-3">
      <LiveModalButton
        onClick={() => run(() => finishSession(0, end))}
        disabled={!isValid}
        loading={loading}
        loadingText={t('common.saving')}
        icon={Check}
        className="w-full"
      >
        {t('liveMode.forgotten.save')}
      </LiveModalButton>
      <LiveModalButton variant="secondary" onClick={keepRunning} disabled={loading} className="w-full">
        {t('liveMode.forgotten.keep')}
      </LiveModalButton>
      <LiveModalTextButton onClick={() => setConfirmDiscard(true)} disabled={loading}>
        {t('liveMode.forgotten.discard')}
      </LiveModalTextButton>
    </div>
  );

  return (
    <LiveModalShell
      title={t('liveMode.forgotten.title')}
      subtitle={t('liveMode.forgotten.body', {
        work: selectedWork?.name || t('common.work'),
        hours: Math.floor((Date.now() - start.getTime()) / HOUR_MS),
      })}
      onClose={keepRunning}
      footer={footer}
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3 border-y border-white/30 py-4">
          <Moment label={t('liveMode.forgotten.started')} time={timeLabel(start)} day={dayLabel(start)} />
          <ArrowRight size={20} className="flex-shrink-0 text-white" aria-hidden="true" />
          <Moment
            label={t('liveMode.forgotten.ended')}
            time={end ? timeLabel(end) : '--:--'}
            day={end ? dayLabel(end) : '\u00A0'}
          />
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-white">{t('liveMode.forgotten.endLabel')}</span>
          <input
            type="time"
            value={time}
            onChange={(e) => pickTime(e.target.value)}
            className="h-12 w-full rounded-xl border-0 bg-white px-4 text-lg font-semibold tabular-nums text-slate-900 focus:outline-none focus:ring-4 focus:ring-white/50"
            style={{ colorScheme: 'light' }}
          />
        </label>

        <div>
          <p id="live-duration-label" className="mb-2 text-sm font-medium text-white">{t('liveMode.forgotten.durationLabel')}</p>
          <div role="group" aria-labelledby="live-duration-label" className="grid grid-cols-5 gap-2">
            {DURATIONS.map((hours) => {
              const value = toTimeValue(new Date(start.getTime() + hours * HOUR_MS));
              const selected = value === time;
              return (
                <button
                  key={hours}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => pickTime(value)}
                  className={`h-11 rounded-xl text-sm font-semibold ring-2 ring-inset ring-white transition-colors ${
                    selected ? 'bg-white' : 'text-white hover:bg-white/15'
                  }`}
                  style={selected ? { color: colors.primaryStrong } : undefined}
                >
                  {hours} h
                </button>
              );
            })}
          </div>
        </div>

        {isValid ? (
          <p className="text-sm text-white" aria-live="polite">
            <strong>{worked}</strong>
            {earnings > 0 && <> · {t('shifts.estimatedEarnings')}: <strong>{formatCurrencyExact(earnings)}</strong></>}
          </p>
        ) : (
          <p role="alert" className="text-sm font-medium text-white">{t('liveMode.forgotten.invalid')}</p>
        )}
        {error && <p role="alert" className="rounded-xl bg-white p-3 text-sm font-medium text-red-700">{error}</p>}
      </div>
    </LiveModalShell>
  );
};

export default LiveModeForgottenModal;
