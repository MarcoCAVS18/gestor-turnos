// src/components/notices/FinishedShiftFlight/index.jsx
// When a Live shift ends, a card with its summary shows in the middle of the
// screen and flies into the bell, where it stays as a notice.

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { useNotices } from '../../../contexts/NoticesContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { flowingGradient } from '../../../utils/colorUtils';

// Appear, stay long enough to be read, fly
const DURATION = 2.4;
const TIMES = [0, 0.1, 0.7, 1];

// The bell in use: the sidebar one on desktop, the header one on phones
const findBell = () => [...document.querySelectorAll('[data-notices-bell]')]
  .map((el) => el.getBoundingClientRect())
  .find((r) => r.width > 0);

const Flight = ({ notice, onLand }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const reduceMotion = useReducedMotion();
  const [target] = useState(() => {
    const bell = findBell();
    return bell && {
      x: bell.left + bell.width / 2 - window.innerWidth / 2,
      y: bell.top + bell.height / 2 - window.innerHeight / 2,
    };
  });
  const flies = target && !reduceMotion;

  // No bell on this screen, or less motion wanted: the notice is just there
  useEffect(() => { if (!flies) onLand(); }, [flies, onLand]);
  if (!flies) return null;

  const { key, params } = notice;
  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-[10000] flex items-center justify-center" aria-hidden="true">
      <motion.div
        className="gradient-flow max-w-[18rem] rounded-xl px-4 py-3 text-white shadow-2xl"
        style={{ backgroundImage: flowingGradient(colors.primary) }}
        initial={{ opacity: 0, scale: 0.85, x: 0, y: 0 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [0.85, 1, 1, 0.08], x: [0, 0, 0, target.x], y: [0, 0, 0, target.y] }}
        transition={{
          duration: DURATION,
          times: TIMES,
          ease: ['easeOut', 'linear', [0.5, 0, 0.75, 0.4]],
          // Solid until it is about to touch the bell
          opacity: { duration: DURATION, times: [0, 0.1, 0.94, 1] },
        }}
        onAnimationComplete={onLand}
      >
        <p className="text-sm font-semibold leading-snug">{t(`notices.items.${key}.title`, params)}</p>
        <p className="mt-0.5 text-xs">{t(`notices.items.${key}.text`, params)}</p>
      </motion.div>
    </div>,
    document.body
  );
};

const FinishedShiftFlight = () => {
  const { arriving, land } = useNotices();
  return arriving ? <Flight key={arriving.id} notice={arriving} onLand={land} /> : null;
};

export default FinishedShiftFlight;
