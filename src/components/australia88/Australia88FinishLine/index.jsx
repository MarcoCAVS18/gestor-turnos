// src/components/australia88/Australia88FinishLine/index.jsx
// "Finish line" card for the WHV page (F-1). Built on the user's own shifts,
// which counters that only take weekly hours can't do:
//   - the exact date the roster gets them to the goal, or an estimate at their
//     recent pace when it doesn't (clearly marked as an estimate);
//   - a track: worked (solid) + rostered (striped) against the goal;
//   - for whoever lodges with 88 days, whether they make it by 28 Feb 2027;
//   - what this week still needs to count as a full-time week (7 days).
// Self-contained: reads useAustralia88Projection. Hidden once the goal is met.

import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Flag, Zap, CheckCircle2, CalendarClock } from 'lucide-react';
import Card from '../../ui/Card';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useFormatDecimal } from '../../../hooks/useFormatDecimal';
import { useAustralia88Projection } from '../../../hooks/useAustralia88Projection';
import { useLodgeDeadline } from '../../../hooks/useLodgeDeadline';
import { LodgeOutlookLine, LodgeOutOfReach } from './LodgeDeadline';
import { createSafeDate } from '../../../utils/time';

const formatDay = (dateKey, locale) =>
  createSafeDate(dateKey).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });

const pct = (value, goal) => `${Math.max(0, Math.min(100, (value / goal) * 100))}%`;

const Track = ({ current, scheduled, goal, color, textColor, fmt, t }) => (
  <div>
    <div className="relative h-3 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden" aria-hidden="true">
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full"
        style={{ backgroundColor: color }}
        initial={{ width: 0 }}
        animate={{ width: pct(current, goal) }}
        transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
      />
      <motion.div
        className="absolute inset-y-0"
        style={{
          left: pct(current, goal),
          backgroundImage: `repeating-linear-gradient(135deg, ${color}66 0 4px, ${color}22 4px 8px)`,
        }}
        initial={{ width: 0 }}
        animate={{ width: pct(Math.min(scheduled, goal - current), goal) }}
        transition={{ duration: 0.6, delay: 0.5, ease: 'easeOut' }}
      />
    </div>
    <div className="flex items-center justify-between mt-2 text-[11px] text-gray-500 dark:text-slate-400">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
          {t('australia88.finishLine.legendWorked')} {fmt(current)}
        </span>
        {scheduled > 0 && (
          <span className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundImage: `repeating-linear-gradient(135deg, ${color}99 0 2px, ${color}33 2px 4px)` }}
            />
            {t('australia88.finishLine.legendRostered')} +{fmt(scheduled)}
          </span>
        )}
      </div>
      <span className="flex items-center gap-1 font-medium" style={{ color: textColor }}>
        <Flag size={11} /> {goal}
      </span>
    </div>
  </div>
);

const WeekBooster = ({ week, colors, fmt, t }) => {
  if (week.isFullTime) {
    return (
      <div className="flex items-start gap-3 rounded-xl p-3 bg-emerald-50 dark:bg-emerald-900/20">
        <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
        <div>
          <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">{t('australia88.finishLine.week.fullTitle')}</p>
          <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">{t('australia88.finishLine.week.full')}</p>
        </div>
      </div>
    );
  }
  if (!week.reachable || week.gain <= 0 || week.daysWorked === 0) return null;
  if (week.daysMissing === 0 && week.hoursMissing === 0) return null;

  const params = { count: week.daysMissing, hours: fmt(week.hoursMissing), gain: fmt(week.gain) };
  const message = week.daysMissing > 0 && week.hoursMissing > 0
    ? t('australia88.finishLine.week.daysAndHours', params)
    : week.daysMissing > 0
      ? t('australia88.finishLine.week.days', params)
      : t('australia88.finishLine.week.hours', params);

  return (
    <div className="flex items-start gap-3 rounded-xl p-3" style={{ backgroundColor: colors.transparent10 }}>
      <Zap size={18} className="shrink-0 mt-0.5" style={{ color: colors.primary }} />
      <div className="min-w-0">
        <p className="text-sm font-semibold" style={{ color: colors.primaryText }}>
          {t('australia88.finishLine.week.title')}
        </p>
        <p className="text-xs text-gray-600 dark:text-slate-300 mt-0.5">{message}</p>
        <p className="text-[11px] text-gray-500 dark:text-slate-500 mt-1">
          {t('australia88.finishLine.week.sofar', { days: fmt(week.visaDays) })}
        </p>
      </div>
    </div>
  );
};

const Australia88FinishLine = () => {
  const { t, i18n } = useTranslation();
  const colors = useThemeColors();
  const fmt = useFormatDecimal();
  const projection = useAustralia88Projection();
  const outlook = useLodgeDeadline();
  if (!projection || projection.complete) return null;

  const { target: goal, currentDays, scheduledDays, projectedDays, rosterFinishDate, paceFinishDate, paceDaysPerWeek, currentWeek, year } = projection;
  const locale = i18n.language;

  let label;
  let headline;
  let detail;
  if (rosterFinishDate) {
    label = t('australia88.finishLine.withRoster', { goal });
    headline = formatDay(rosterFinishDate, locale);
    detail = t('australia88.finishLine.rosterAdds', { days: fmt(scheduledDays), projected: fmt(projectedDays), goal });
  } else if (paceFinishDate) {
    label = t('australia88.finishLine.atPace', { goal, pace: fmt(paceDaysPerWeek) });
    headline = `≈ ${formatDay(paceFinishDate, locale)}`;
    detail = scheduledDays > 0
      ? t('australia88.finishLine.rosterShort', { days: fmt(scheduledDays) })
      : t('australia88.finishLine.bringForward');
  } else {
    label = t('australia88.finishLine.noDataLabel');
    headline = '—';
    detail = t('australia88.finishLine.noData', { goal });
  }

  return (
    <Card className="space-y-5">
      <div>
        <p className="text-base font-semibold text-gray-900 dark:text-white">{t('australia88.finishLine.title')}</p>
        <p className="text-xs text-gray-500 dark:text-slate-400">{t('australia88.finishLine.subtitle', { year, goal })}</p>
      </div>

      {outlook?.status === 'outOfReach' ? <LodgeOutOfReach outlook={outlook} /> : (
        <div>
          <p className="flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-slate-400">
            <CalendarClock size={13} />
            {label}
          </p>
          <p className="text-3xl font-bold mt-1 capitalize" style={{ color: colors.primary }}>{headline}</p>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">{detail}</p>
          {outlook && <LodgeOutlookLine outlook={outlook} />}
        </div>
      )}

      <Track current={currentDays} scheduled={scheduledDays} goal={goal} color={colors.primary} textColor={colors.primaryText} fmt={fmt} t={t} />

      <WeekBooster week={currentWeek} colors={colors} fmt={fmt} t={t} />

      <p className="text-[11px] text-gray-500 dark:text-slate-500 leading-relaxed">{t('australia88.finishLine.footnote')}</p>
    </Card>
  );
};

export default Australia88FinishLine;
