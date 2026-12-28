// src/components/modals/liveMode/shared/LiveModalShell.jsx
// Frame of the Live Mode dialogs: accent gradient, badge, title, close button,
// a body that scrolls when it doesn't fit and a footer that stays in view.
// - badge: replaces the default "Live Mode" badge text (e.g. running / paused)
// - busy: something is being saved, so the dialog can't be closed
// - onTop: opens over another Live Mode dialog

import React, { useId, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { Sparkles, Timer, X } from 'lucide-react';
import { motion } from 'framer-motion';
import Flex from '../../../ui/Flex';
import { useThemeColors } from '../../../../hooks/useThemeColors';
import { useTopEscape } from '../../../../hooks/useTopEscape';
import { generateColorVariations } from '../../../../utils/colorUtils';

const LiveModalShell = ({ title, subtitle, badge, onClose, busy = false, onTop = false, footer, children }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const titleId = useId();

  const gradient = useMemo(() => {
    const palette = generateColorVariations(colors.primary) || { lighter: colors.primary, darker: colors.primaryDark };
    return `linear-gradient(135deg, ${palette.lighter} 0%, ${colors.primary} 50%, ${palette.darker} 100%)`;
  }, [colors.primary, colors.primaryDark]);

  useTopEscape(onClose, !busy);

  return createPortal(
    <Flex variant="center" className="fixed inset-0 bg-black/60 backdrop-blur-sm p-4" style={{ zIndex: onTop ? 10000 : 9999 }}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-md flex-col overflow-hidden rounded-2xl"
        style={{ background: gradient }}
      >
        <Timer
          className="pointer-events-none absolute -right-4 -bottom-4 text-white/5"
          size={120}
          strokeWidth={1}
          style={{ transform: 'rotate(-20deg)' }}
          aria-hidden="true"
        />

        <div className="relative flex items-start justify-between gap-4 px-6 pt-6 pb-4">
          <div className="min-w-0">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
              {badge || (
                <>
                  <Sparkles size={12} className="text-yellow-300" aria-hidden="true" />
                  <span>{t('calendar.liveMode')}</span>
                </>
              )}
            </div>
            <h2 id={titleId} className="text-2xl font-bold leading-tight text-white">{title}</h2>
            {subtitle && <p className="mt-2 text-sm text-white/90">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label={t('common.close')}
            className="flex-shrink-0 rounded-xl bg-white/10 p-2 transition-colors hover:bg-white/20 disabled:opacity-50"
          >
            <X size={20} className="text-white" />
          </button>
        </div>

        <div className="relative min-h-0 flex-1 overflow-y-auto px-6 pb-4">{children}</div>

        {footer && <div className="relative px-6 pb-6 pt-2">{footer}</div>}
      </motion.div>
    </Flex>,
    document.body
  );
};

export default LiveModalShell;
