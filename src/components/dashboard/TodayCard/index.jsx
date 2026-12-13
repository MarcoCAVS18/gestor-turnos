// src/components/dashboard/TodayCard/index.jsx
// First card of the dashboard (UX-3): greeting, the next shift (or the one in
// progress) and the two things you come to do — track a shift live or log one.
// While a Live Mode session runs, the dashboard shows LiveModeCard instead.

import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarClock, Timer, Plus, Briefcase } from 'lucide-react';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useGreeting } from '../../../hooks/useGreeting';
import { flowingGradient } from '../../../utils/colorUtils';
import { createSafeDate } from '../../../utils/time';
import BaseAnnouncementCard from '../../cards/base/BaseAnnouncementCard';

// Started but not finished (nextShift already excludes finished ones)
const hasStarted = (shift, now = new Date()) => {
  const date = shift?.startDate || shift?.date;
  if (!date || !shift.startTime) return false;
  const start = createSafeDate(date);
  const [h, m] = shift.startTime.split(':').map(Number);
  start.setHours(h || 0, m || 0, 0, 0);
  return start <= now;
};

const ActionButton = ({ icon: Icon, children, onClick, solid, color }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 whitespace-nowrap rounded-xl text-sm font-semibold shadow-md transition-transform active:scale-95 hover:scale-[1.02] ${
      solid ? 'bg-white' : 'bg-white/20 text-white border border-white/25 backdrop-blur-sm'
    }`}
    style={solid ? { color } : undefined}
  >
    <Icon size={16} className="flex-shrink-0" />
    {children}
  </button>
);

const TodayCard = memo(({ nextShift, works = [], formatDate, hasWorks, onStartLive, onNewShift, onNewWork, className = '' }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { greeting, name, emoji } = useGreeting();

  const work = nextShift ? works.find((w) => w.id === nextShift.workId) : null;
  const inProgress = nextShift ? hasStarted(nextShift) : false;
  const date = nextShift?.startDate || nextShift?.date;
  const timeRange = nextShift?.startTime
    ? `${nextShift.startTime}${nextShift.endTime ? `–${nextShift.endTime}` : ''}`
    : null;

  return (
    <BaseAnnouncementCard gradient={flowingGradient(colors.primary)} decorativeIcon={CalendarClock} className={className}>
      <div className="p-5 sm:p-6 flex flex-col gap-4 h-full">
        <p className="text-white/90 text-sm font-medium">
          {greeting} {name && `${name} `}{emoji}
        </p>

        <div className="flex-1">
          {nextShift ? (
            <>
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/70">
                {inProgress ? t('dashboard.today.inProgress') : t('dashboard.today.nextShift')}
              </p>
              {/* Each part stays on one line; on narrow screens the time drops below */}
              <p className="mt-1 text-2xl sm:text-3xl font-bold text-white leading-tight flex flex-wrap gap-x-2">
                {inProgress ? (
                  <span className="whitespace-nowrap">{t('dashboard.today.until', { time: nextShift.endTime })}</span>
                ) : (
                  <>
                    <span className="whitespace-nowrap">{formatDate(date)}</span>
                    {timeRange && <span className="whitespace-nowrap text-white/90 font-semibold">{timeRange}</span>}
                  </>
                )}
              </p>
              <p className="mt-1.5 flex items-center gap-2 text-sm text-white/90">
                <span
                  className="w-2.5 h-2.5 rounded-full ring-2 ring-white/60 flex-shrink-0"
                  style={{ backgroundColor: work?.color || '#fff' }}
                />
                <span className="truncate">{work?.name || t('dashboard.today.shift')}</span>
              </p>
            </>
          ) : (
            <>
              <p className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                {t('dashboard.today.nothingScheduled')}
              </p>
              <p className="mt-1.5 text-sm text-white/85">
                {hasWorks ? t('dashboard.today.nothingScheduledDesc') : t('dashboard.today.noWorksDesc')}
              </p>
            </>
          )}
        </div>

        <div className="grid grid-cols-2 sm:flex gap-2">
          {hasWorks ? (
            <>
              <ActionButton icon={Timer} onClick={onStartLive} solid color={colors.primary}>
                {t('dashboard.today.startLive')}
              </ActionButton>
              <ActionButton icon={Plus} onClick={onNewShift}>
                {t('dashboard.today.logShift')}
              </ActionButton>
            </>
          ) : (
            <ActionButton icon={Briefcase} onClick={onNewWork} solid color={colors.primary}>
              {t('dashboard.quickActions.newWork')}
            </ActionButton>
          )}
        </div>
      </div>
    </BaseAnnouncementCard>
  );
});

TodayCard.displayName = 'TodayCard';
export default TodayCard;
