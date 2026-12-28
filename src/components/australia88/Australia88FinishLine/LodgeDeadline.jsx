// src/components/australia88/Australia88FinishLine/LodgeDeadline.jsx
// What the 28 Feb 2027 deadline means for someone lodging with 88 days: one
// line while they can make it; once they can't, why and the change to 120.

import { useTranslation } from 'react-i18next';
import Button from '../../ui/Button';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useFormatDecimal } from '../../../hooks/useFormatDecimal';
import { useSecondVisaRule } from '../../../hooks/useSecondVisaRule';
import { SECOND_VISA_DAYS, SECOND_VISA_RULES } from '../../../services/australia88Service';

export const LodgeOutlookLine = ({ outlook }) => {
  const { t } = useTranslation();
  const fmt = useFormatDecimal();
  return (
    <p className="text-sm text-gray-700 dark:text-slate-300 mt-2">
      {outlook.status === 'onTime'
        ? t('australia88.finishLine.deadline.onTime')
        : t('australia88.finishLine.deadline.needs', { pace: fmt(outlook.neededPerWeek) })}
    </p>
  );
};

export const LodgeOutOfReach = ({ outlook }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const fmt = useFormatDecimal();
  const { setRule } = useSecondVisaRule();
  return (
    <div>
      <p className="text-lg font-bold leading-snug text-gray-900 dark:text-white">{t('australia88.finishLine.deadline.outTitle')}</p>
      <p className="text-sm text-gray-600 dark:text-slate-300 mt-1.5 mb-3 max-w-prose">
        {t('australia88.finishLine.deadline.outText', { max: fmt(outlook.maxDays) })}
      </p>
      <Button themeColor={colors.primary} onClick={() => setRule(SECOND_VISA_RULES.NEW)}>
        {t('australia88.finishLine.deadline.change', { days: SECOND_VISA_DAYS })}
      </Button>
    </div>
  );
};
