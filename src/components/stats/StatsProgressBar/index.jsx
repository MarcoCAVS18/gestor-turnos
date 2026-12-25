// src/components/stats/StatsProgressBar/index.jsx

import { useTranslation } from 'react-i18next';
import { Clock, DollarSign, Target, Trophy, TrendingUp, Flame } from 'lucide-react';
import { motion } from 'framer-motion';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { formatCurrency } from '../../../utils/currency';
import Card from '../../ui/Card';
import Flex from '../../ui/Flex';
import ProgressBar from '../../ui/ProgressBar';
import SetWeeklyGoalLink from '../../shared/SetWeeklyGoalLink';
import { readableTextVars } from '../../../utils/colorUtils';
import { useFormatHours } from '../../../hooks/useFormatHours';

const StatsProgressBar = ({ className = '', currentData, weeklyHoursGoal }) => {
  const { t } = useTranslation();
  const fmtHours = useFormatHours();
  const { hoursWorked, totalEarned } = currentData;
  const colors = useThemeColors();

  // Without a goal the card shows what was worked and earned, and asks for one
  const hasGoal = weeklyHoursGoal > 0;
  const goalHours = hasGoal ? weeklyHoursGoal : 0;
  const percentage = hasGoal ? (hoursWorked / goalHours) * 100 : 0;
  const limitedPercentage = Math.min(Math.max(percentage, 0), 100);
  const isGoalMet = percentage >= 100;
  const overHours = Math.max(0, hoursWorked - goalHours);

  const getProgressColor = () => {
    if (isGoalMet) return '#10B981';
    if (percentage >= 75) return colors.primary;
    if (percentage >= 50) return '#F59E0B';
    return '#EF4444';
  };

  const getMilestoneLabel = () => {
    if (percentage >= 150) return { text: t('stats.progressBar.milestoneOverachiever'), icon: Flame, color: '#EF4444' };
    if (percentage >= 100) return { text: t('stats.progressBar.milestoneGoal'), icon: Trophy, color: '#10B981' };
    if (percentage >= 75) return { text: t('stats.progressBar.milestoneAlmost'), icon: TrendingUp, color: colors.primary };
    return null;
  };

  const milestone = hasGoal ? getMilestoneLabel() : null;

  if (!hasGoal) {
    return (
      <Card className={`${className} flex flex-col`}>
        <div className="flex-1 flex flex-col justify-between gap-4">
          <h3 className="font-semibold text-gray-800 dark:text-white flex items-center">
            <Target size={18} className="mr-2" style={{ color: colors.primary }} />
            {t('stats.progressBar.title')}
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <Flex>
              <Clock size={16} className="text-blue-500 mr-2 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{t('stats.progressBar.worked')}</p>
                <p className="font-medium dark:text-white">{fmtHours(hoursWorked)}h</p>
              </div>
            </Flex>
            <Flex>
              <DollarSign size={16} className="text-green-600 dark:text-green-400 mr-2 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{t('stats.progressBar.earnings')}</p>
                <p className="font-medium dark:text-white">{formatCurrency(totalEarned)}</p>
              </div>
            </Flex>
          </div>

          <SetWeeklyGoalLink />
        </div>
      </Card>
    );
  }

  return (
    <Card className={`${className} flex flex-col`}>
      <div className="flex-1 flex flex-col justify-between gap-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-800 dark:text-white flex items-center">
            <Target size={18} className="mr-2" style={{ color: colors.primary }} />
            {t('stats.progressBar.title')}
          </h3>
          {milestone && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 15 }}
              className="text-readable flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] sm:text-xs font-medium whitespace-nowrap flex-shrink-0"
              style={{ backgroundColor: `${milestone.color}15`, ...readableTextVars(milestone.color) }}
            >
              <milestone.icon size={12} className="flex-shrink-0" />
              <span className="truncate max-w-[100px] sm:max-w-[140px]">{milestone.text}</span>
            </motion.div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <Flex variant="between" className="text-sm">
            <span className="font-medium dark:text-gray-200">{hoursWorked.toFixed(1)} {t('stats.progressBar.hoursWorked')}</span>
            <span className="text-gray-500 dark:text-gray-400">{goalHours}h {t('stats.progressBar.hourGoal')}</span>
          </Flex>

          <ProgressBar
            value={limitedPercentage}
            color={getProgressColor()}
            height="h-3"
          />

          {/* Percentage indicator */}
          <div className="flex justify-end">
            <span
              className="text-xs font-semibold"
              style={{ color: getProgressColor() }}
            >
              {limitedPercentage.toFixed(0)}%
            </span>
          </div>
        </div>

        {/* Stats Row */}
        <Flex variant="between" className="pt-2 border-t dark:border-slate-700">
          <Flex>
            <Clock size={16} className="text-blue-500 mr-2 flex-shrink-0" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">{t('stats.progressBar.remaining')}</p>
              <p className="font-medium dark:text-white">
                {fmtHours(Math.max(0, goalHours - hoursWorked))}h
              </p>
            </div>
          </Flex>

          <Flex>
            <DollarSign size={16} className="text-green-600 dark:text-green-400 mr-2 flex-shrink-0" />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">{t('stats.progressBar.earnings')}</p>
              <p className="font-medium dark:text-white">{formatCurrency(totalEarned)}</p>
            </div>
          </Flex>

          <Flex>
            <Target size={16} className="mr-2 flex-shrink-0" style={{ color: colors.primary }} />
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">{t('stats.progressBar.goal')}</p>
              <p className="font-medium dark:text-white">{goalHours}h</p>
            </div>
          </Flex>
        </Flex>

        {/* Goal Achievement Celebration */}
        {isGoalMet && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="relative overflow-hidden rounded-xl"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 opacity-10" />
            <div className="relative p-4 flex items-center gap-3">
              <motion.div
                initial={{ rotate: -15, scale: 0 }}
                animate={{ rotate: [0, -10, 5, 0], scale: 1 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center flex-shrink-0 shadow-lg"
              >
                <Trophy size={20} className="text-white" />
              </motion.div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  {percentage >= 150
                    ? t('stats.progressBar.celebrationIncredible')
                    : percentage >= 120
                    ? t('stats.progressBar.celebrationExceeded')
                    : t('stats.progressBar.celebrationAchieved')}
                </p>
                <p className="text-xs text-emerald-600/80 dark:text-emerald-500/80">
                  {overHours > 0
                    ? t('stats.progressBar.overGoalMessage', { hours: hoursWorked.toFixed(1), over: overHours.toFixed(1), goal: goalHours })
                    : t('stats.progressBar.goalCompletedMessage', { goal: goalHours })
                  }
                </p>
              </div>
              {/* Sparkle dots */}
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.2, 1] }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </Card>
  );
};

export default StatsProgressBar;
