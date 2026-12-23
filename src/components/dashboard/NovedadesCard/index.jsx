// src/components/dashboard/NovedadesCard/index.jsx
//
// "Novedades" (What's new) card for the Dashboard. Clicking it flips between the
// latest updates and the "Próximamente" (coming soon) list. An update marked
// `important` is pinned on top as a highlighted notice with a link to Blogary.

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles, Rocket, ChevronRight, ChevronLeft, AlertCircle, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../../../hooks/useThemeColors';
import Card from '../../ui/Card';
import { RECENT_UPDATES, UPCOMING_UPDATES, localizeUpdate } from '../../../data/updates';
import { blogPath, toBlogLang } from '../../../utils/blog';
import { useDateLocale } from '../../../hooks/useDateLocale';

const SHOWN = 3;

const variants = {
  initial: { opacity: 0, scale: 0.97, filter: 'blur(4px)' },
  animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
  exit: { opacity: 0, scale: 1.03, filter: 'blur(4px)' },
};

const NovedadesCard = ({ className }) => {
  const { t, i18n } = useTranslation();
  const dateLocale = useDateLocale();
  const colors = useThemeColors();
  const [showUpcoming, setShowUpcoming] = useState(false);

  const lang = (i18n.language || 'en').split('-')[0];
  const pinned = RECENT_UPDATES.find((u) => u.important);
  const recent = RECENT_UPDATES.filter((u) => u !== pinned).slice(0, pinned ? SHOWN - 1 : SHOWN);

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleDateString(dateLocale, {
        day: 'numeric',
        month: 'short',
      });
    } catch {
      return iso;
    }
  };

  return (
    <Card
      variant="elevated"
      className={`${className} cursor-pointer select-none overflow-hidden relative flex flex-col`}
      onClick={() => setShowUpcoming((v) => !v)}
    >
      <AnimatePresence mode="wait" initial={false}>
        {!showUpcoming ? (
          /* ── Recent updates ── */
          <motion.div
            key="recent"
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25 }}
            className="flex flex-col h-full"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold flex items-center text-gray-800 dark:text-gray-100">
                <Sparkles size={18} style={{ color: colors.primary }} className="mr-2 flex-shrink-0" />
                {t('dashboard.updates.title')}
              </h3>
              <span
                className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full"
                style={{ backgroundColor: `${colors.primary}15`, color: colors.primaryText }}
              >
                {t('dashboard.updates.badge')}
              </span>
            </div>

            {pinned && (
              <div
                className="mb-3 rounded-xl p-3 border"
                style={{ borderColor: `${colors.primary}40`, backgroundColor: `${colors.primary}0D` }}
              >
                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide" style={{ color: colors.primaryText }}>
                  <AlertCircle size={12} />
                  {t('dashboard.updates.important')} · {formatDate(pinned.date)}
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-800 dark:text-gray-100">{localizeUpdate(pinned.title, lang)}</p>
                <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-300 leading-snug">{localizeUpdate(pinned.description, lang)}</p>
                {pinned.blogSlug && (
                  <Link
                    to={blogPath(toBlogLang(lang), pinned.blogSlug)}
                    onClick={(e) => e.stopPropagation()}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold"
                    style={{ color: colors.primaryText }}
                  >
                    {t('dashboard.updates.readMore')}
                    <ArrowRight size={12} />
                  </Link>
                )}
              </div>
            )}

            <div className="space-y-3 flex-grow">
              {recent.map((u) => (
                <div key={u.id} className="flex gap-2.5">
                  <div
                    className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                    style={{ backgroundColor: colors.primary }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
                        {localizeUpdate(u.title, lang)}
                      </p>
                      <span className="text-[10px] text-gray-400 flex-shrink-0">{formatDate(u.date)}</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-snug line-clamp-2">
                      {localizeUpdate(u.description, lang)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div
              className="flex items-center justify-center gap-1 mt-3 pt-3 border-t border-gray-100 dark:border-slate-700 text-xs font-medium"
              style={{ color: colors.primaryText }}
            >
              {t('dashboard.updates.seeUpcoming')}
              <ChevronRight size={13} />
            </div>
          </motion.div>
        ) : (
          /* ── Coming soon ── */
          <motion.div
            key="upcoming"
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25 }}
            className="flex flex-col h-full"
          >
            <div className="flex items-center mb-3">
              <h3 className="text-base font-semibold flex items-center text-gray-800 dark:text-gray-100">
                <Rocket size={18} style={{ color: colors.primary }} className="mr-2 flex-shrink-0" />
                {t('dashboard.updates.upcomingTitle')}
              </h3>
            </div>

            <div className="space-y-3 flex-grow">
              {UPCOMING_UPDATES.slice(0, 3).map((u) => (
                <div key={u.id} className="flex gap-2.5">
                  <div
                    className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 border"
                    style={{ borderColor: colors.primary }}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
                      {localizeUpdate(u.title, lang)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-snug line-clamp-2">
                      {localizeUpdate(u.description, lang)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div
              className="flex items-center justify-center gap-1 mt-3 pt-3 border-t border-gray-100 dark:border-slate-700 text-xs font-medium"
              style={{ color: colors.primaryText }}
            >
              <ChevronLeft size={13} />
              {t('dashboard.updates.back')}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};

export default NovedadesCard;
