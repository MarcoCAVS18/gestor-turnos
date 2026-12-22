// src/components/shared/SetWeeklyGoalLink/index.jsx
// Shown where a weekly hours goal would go when there's none yet:
// one line saying so, and a button to the goals section of Settings.

import { useTranslation } from 'react-i18next';
import { Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeColors } from '../../../hooks/useThemeColors';

const SetWeeklyGoalLink = ({ className = '' }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  return (
    <div
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 border border-dashed ${className}`}
      style={{ borderColor: colors.transparent30 }}
    >
      <Target size={16} style={{ color: colors.primary }} className="flex-shrink-0" />
      <span className="flex-1 text-sm text-gray-700 dark:text-gray-200">{t('shared.weeklyGoal.none')}</span>
      <Link
        to="/settings#goals"
        className="flex-shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
        style={{ backgroundColor: colors.primaryStrong }}
      >
        {t('shared.weeklyGoal.set')}
      </Link>
    </div>
  );
};

export default SetWeeklyGoalLink;
