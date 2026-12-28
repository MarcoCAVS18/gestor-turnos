// src/components/calendar/CalendarLiveCard/index.jsx
// The running Live session above the shifts of the day: the job first, then
// Live Mode, with the gradient and clock of the dashboard card. Tapping it opens the
// session, where it is paused or ended.

import { useTranslation } from 'react-i18next';
import { Timer } from 'lucide-react';
import { useLiveModeContext } from '../../../contexts/LiveModeContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useDateLocale } from '../../../hooks/useDateLocale';
import { flowingGradient } from '../../../utils/colorUtils';
import BaseAnnouncementCard from '../../cards/base/BaseAnnouncementCard';
import WorkAvatar from '../../work/WorkAvatar';
import AnimatedNumber, { AnimatedClock } from '../../ui/AnimatedNumber';

const CalendarLiveCard = ({ onOpen }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const dateLocale = useDateLocale();
  const { isPaused, isLongRunning, liveSession, formattedTime, currentEarnings, selectedWork } = useLiveModeContext();

  const job = selectedWork?.name || t('dashboard.liveMode.liveShift');
  const time = new Date(liveSession.startedAt).toLocaleTimeString(dateLocale, { hour: '2-digit', minute: '2-digit' });
  const detail = isLongRunning
    ? t('notices.items.liveForgotten.title')
    : t(isPaused ? 'calendar.livePaused' : 'calendar.liveSince', { time });

  return (
    <BaseAnnouncementCard onClick={onOpen} gradient={flowingGradient(colors.primary)} decorativeIcon={Timer} className="flex-shrink-0 cursor-pointer">
      {/* A button for the keyboard; its click reaches the card */}
      <button type="button" className="flex w-full items-center justify-between gap-4 rounded-xl px-4 py-4 text-left text-white focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white">
        <span className="flex min-w-0 items-center gap-3">
          {/* The outline keeps it visible when the job has the theme colour */}
          <span className="flex-shrink-0 rounded-lg ring-2 ring-white/40">
            <WorkAvatar name={job} color={selectedWork?.avatarColor || selectedWork?.color} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-lg font-bold leading-snug">{job}</span>
            <span className="mt-0.5 block text-xs leading-snug">{detail}</span>
          </span>
        </span>
        <span className="flex flex-shrink-0 flex-col items-end gap-1">
          <span className="font-mono text-lg font-bold sm:text-2xl leading-tight"><AnimatedClock time={formattedTime} /></span>
          {selectedWork && (
            <span className="rounded-lg bg-white/10 px-2 py-0.5 text-sm font-semibold">
              <AnimatedNumber value={currentEarnings} format="currencyExact" continuous />
            </span>
          )}
        </span>
      </button>
    </BaseAnnouncementCard>
  );
};

export default CalendarLiveCard;
