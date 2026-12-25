// src/components/integrations/CalendarFeedCard.jsx
// Subscribe to your shifts from any calendar app: what it does in three steps,
// the button, and "copy link" for other apps once the link exists.

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Check, Copy } from 'lucide-react';
import { useThemeColors } from '../../hooks/useThemeColors';
import Card from '../ui/Card';
import Button from '../ui/Button';

const CAL_COLOR = '#3B82F6';

const CalendarFeedCard = ({ feed, onSubscribe, onCopy }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const steps = ['step1', 'step2', 'step3'];

  return (
    <section>
      <h2 className="px-1 mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">{t('integrations.groups.calendar')}</h2>
      <Card padding="none" className="overflow-hidden">
        <div className="p-4 flex items-start gap-3" style={{ background: `linear-gradient(135deg, ${CAL_COLOR}14 0%, ${CAL_COLOR}03 100%)` }}>
          <span className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${CAL_COLOR}1A`, color: CAL_COLOR }}>
            <Calendar size={20} />
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 dark:text-gray-100">{t('integrations.calendar.title')}</p>
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{t('integrations.calendar.description')}</p>
          </div>
        </div>

        <ol className="px-4 pt-2 space-y-2.5">
          {steps.map((s, i) => (
            <li key={s} className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-300">
              <span className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold text-white" style={{ backgroundColor: colors.primaryStrong }}>{i + 1}</span>
              <span className="pt-0.5">{t(`integrations.howItWorks.${s}`)}</span>
            </li>
          ))}
        </ol>

        <div className="p-4 space-y-2">
          <Button
            themeColor={colors.primary}
            icon={Calendar}
            iconPosition="left"
            onClick={onSubscribe}
            loading={feed.loading}
            loadingText={t('integrations.calendar.opening')}
            className="w-full justify-center"
          >
            {t('integrations.calendar.subscribe')}
          </Button>
          {feed.url && (
            <Button
              variant="ghost"
              themeColor={colors.primary}
              icon={feed.copied ? Check : Copy}
              iconPosition="left"
              onClick={onCopy}
              className="w-full justify-center"
            >
              {feed.copied ? t('integrations.calendar.copied') : t('integrations.calendar.copyLink')}
            </Button>
          )}
          {feed.error && <p className="text-xs text-red-600 dark:text-red-400 text-center">{t('integrations.calendar.error')}</p>}
          <p className="text-xs text-gray-500 text-center">{t('integrations.calendar.note')}</p>
        </div>
      </Card>
    </section>
  );
};

export default CalendarFeedCard;
