// src/components/dashboard/ThisWeekSummaryCard/index.jsx
// This week at a glance: earned and hours side by side, shifts and days below,
// and the weekly goal as a single line + bar (or a one-line link to set one).

import { useState, useCallback, memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Target, ChevronRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useApp } from '../../../contexts/AppContext';
import { getLocaleFromI18n } from '../../../utils/locale';
import Card from '../../ui/Card';
import ProgressBar from '../../ui/ProgressBar';
import AnimatedNumber from '../../ui/AnimatedNumber';

// Motivational phrases (tap to change), shown once the week is going well
const MOTIVATIONAL_PHRASES = [
  { good: 'dashboard.motivation.keepGoing', excellent: 'dashboard.motivation.onFire' },
  { good: 'dashboard.motivation.niceWork', excellent: 'dashboard.motivation.crushingIt' },
  { good: 'dashboard.motivation.goodPace', excellent: 'dashboard.motivation.unstoppable' },
  { good: 'dashboard.motivation.stayStrong', excellent: 'dashboard.motivation.amazing' },
  { good: 'dashboard.motivation.youGotThis', excellent: 'dashboard.motivation.legend' },
  { good: 'dashboard.motivation.wellDone', excellent: 'dashboard.motivation.superstar' },
  { good: 'dashboard.motivation.greatEffort', excellent: 'dashboard.motivation.incredible' },
  { good: 'dashboard.motivation.solidWork', excellent: 'dashboard.motivation.topNotch' },
  { good: 'dashboard.motivation.makingMoves', excellent: 'dashboard.motivation.beastMode' },
  { good: 'dashboard.motivation.onTrack', excellent: 'dashboard.motivation.brilliant' },
];

// "Dec 7 – 13" for the Monday-first week containing today
const weekRangeLabel = (locale, now = new Date()) => {
  const start = new Date(now);
  start.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const fmt = (d, opts) => d.toLocaleDateString(locale, opts);
  return start.getMonth() === end.getMonth()
    ? `${fmt(start, { month: 'short', day: 'numeric' })} – ${end.getDate()}`
    : `${fmt(start, { month: 'short', day: 'numeric' })} – ${fmt(end, { month: 'short', day: 'numeric' })}`;
};

const Kpi = ({ label, children, color }) => (
  <div className="flex-1 min-w-0 rounded-xl px-3 py-2.5 bg-gray-50 dark:bg-white/5">
    <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</p>
    <p className="mt-0.5 text-2xl font-bold tabular-nums" style={{ color }}>{children}</p>
  </div>
);

const ThisWeekSummaryCard = memo(({ stats, className = '' }) => {
  const { t, i18n } = useTranslation();
  const colors = useThemeColors();
  const { weeklyHoursGoal } = useApp();
  const [phraseIndex, setPhraseIndex] = useState(0);

  const week = stats.currentWeek || {};
  const earned = week.totalEarned || 0;
  const hours = week.hoursWorked || 0;
  const shifts = week.totalShifts || 0;
  const days = week.daysWorked || 0;

  const hasGoal = weeklyHoursGoal > 0;
  const progress = hasGoal ? Math.min(Math.max((hours / weeklyHoursGoal) * 100, 0), 100) : 0;
  const goalReached = hasGoal && hours >= weeklyHoursGoal;
  const barColor = progress >= 75 ? '#10B981' : progress >= 50 ? colors.primary : '#F59E0B';

  const nextPhrase = useCallback(() => {
    setPhraseIndex((i) => (i + 1 + Math.floor(Math.random() * (MOTIVATIONAL_PHRASES.length - 1))) % MOTIVATIONAL_PHRASES.length);
  }, []);
  const phrase = MOTIVATIONAL_PHRASES[phraseIndex][progress >= 75 ? 'excellent' : 'good'];

  return (
    <Card className={`flex flex-col gap-4 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold flex items-center text-gray-800 dark:text-gray-100">
          <Calendar size={20} style={{ color: colors.primary }} className="mr-2" />
          {t('dashboard.thisWeek.title')}
        </h3>
        <span className="text-xs text-gray-500 dark:text-gray-400 tabular-nums">
          {weekRangeLabel(getLocaleFromI18n(i18n.language))}
        </span>
      </div>

      <div className="flex gap-2">
        <Kpi label={t('dashboard.thisWeek.earned')} color={colors.primary}>
          <AnimatedNumber value={earned} format="currency" highlight />
        </Kpi>
        <Kpi label={t('dashboard.thisWeek.hours')} color={colors.text}>
          <AnimatedNumber value={hours} format="hours" suffix="h" />
        </Kpi>
      </div>

      <p className="-mt-1 text-sm text-gray-500 dark:text-gray-400">
        {shifts > 0
          ? t('dashboard.thisWeek.shiftsDays', { shifts, days, count: shifts })
          : t('dashboard.thisWeek.empty')}
      </p>

      <div className="mt-auto">
        {hasGoal ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                {goalReached
                  ? <Check size={14} className="text-emerald-500" />
                  : <Target size={14} className="text-gray-400" />}
                {goalReached
                  ? t('dashboard.thisWeek.goalReached', { goal: weeklyHoursGoal })
                  : t('dashboard.thisWeek.goalLeft', { left: (weeklyHoursGoal - hours).toFixed(1), goal: weeklyHoursGoal })}
              </span>
              {progress >= 50 && (
                <button type="button" onClick={nextPhrase} className="text-xs font-medium" style={{ color: colors.primary }}>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={phraseIndex}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="inline-block"
                    >
                      {t(phrase)}
                    </motion.span>
                  </AnimatePresence>
                </button>
              )}
            </div>
            <ProgressBar value={progress} color={barColor} />
          </div>
        ) : (
          <Link
            to="/settings#goals"
            className="flex items-center gap-2 rounded-xl px-3 py-2.5 border border-dashed text-sm transition-colors hover:bg-gray-50 dark:hover:bg-white/5"
            style={{ borderColor: colors.transparent30 }}
          >
            <Target size={16} style={{ color: colors.primary }} className="flex-shrink-0" />
            <span className="flex-1 text-gray-700 dark:text-gray-200">{t('dashboard.thisWeek.setGoal')}</span>
            <ChevronRight size={16} className="text-gray-400" />
          </Link>
        )}
      </div>
    </Card>
  );
});

ThisWeekSummaryCard.displayName = 'ThisWeekSummaryCard';
export default ThisWeekSummaryCard;
