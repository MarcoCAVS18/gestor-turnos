// src/components/ui/LogoLoaderModal/index.jsx
// Reusable full-screen loading modal styled like the Live Mode modal:
// a primary-colour gradient card with soft light blobs and white text, with the
// animated Orary logo (its three round shapes pulse in sequence) above a title
// and a message. Used e.g. while verifying an uploaded payslip.
//
// Props:
//   isOpen   - show/hide (exit animation handled via AnimatePresence)
//   title    - bold heading (e.g. "One moment")
//   message  - smaller line below the title
//   steps    - optional [{ title, message }]; when given, the text cycles every
//              `intervalMs` (erase + show next) and holds on the last step —
//              reassuring copy for long waits like OCR.
//   intervalMs - ms between steps (default 2800)
//   logoColor - logo fill (defaults to white, to sit on the gradient)

import React, { useMemo, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { generateColorVariations } from '../../../utils/colorUtils';
import { LOGO_BASE_PATH as BASE_PATH, LOGO_CIRCLE_PATHS, LOGO_VIEWBOX } from '../../brand/OraryLogo';

// Logo paths come from the brand module; the three "o" shapes pulse
// left → middle → right with staggered delays.
const CIRCLES = LOGO_CIRCLE_PATHS.map((d, i) => ({ d, delay: i * 0.15 }));

export const OraryLogoLoader = ({ size = 84, color }) => {
  const colors = useThemeColors();
  const fill = color || colors?.primary || '#EC4899';

  return (
    <svg width={size} height={size} viewBox={`0 0 ${LOGO_VIEWBOX.width} ${LOGO_VIEWBOX.height}`} role="img" aria-label="Orary">
      <path d={BASE_PATH} fill={fill} fillOpacity={0.85} fillRule="evenodd" />
      {CIRCLES.map((c, i) => (
        <motion.path
          key={i}
          d={c.d}
          fill={fill}
          fillRule="evenodd"
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          animate={{ scale: [1, 1.35, 1], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut', delay: c.delay }}
        />
      ))}
    </svg>
  );
};

const LogoLoaderModal = ({ isOpen, title, message, steps = null, intervalMs = 2800, logoColor = '#ffffff' }) => {
  const colors = useThemeColors();

  // Cycle through `steps` while open; hold on the last one.
  const hasSteps = Array.isArray(steps) && steps.length > 0;
  const [stepIndex, setStepIndex] = useState(0);
  useEffect(() => {
    if (!isOpen || !hasSteps || steps.length <= 1) return undefined;
    setStepIndex(0);
    const id = setInterval(() => {
      setStepIndex((i) => Math.min(i + 1, steps.length - 1));
    }, intervalMs);
    return () => clearInterval(id);
  }, [isOpen, hasSteps, steps, intervalMs]);

  const current = hasSteps ? steps[Math.min(stepIndex, steps.length - 1)] : { title, message };
  const stepKey = hasSteps ? stepIndex : 'static';

  const gradient = useMemo(() => {
    const palette = generateColorVariations(colors.primary) || {
      lighter: colors.primary,
      darker: colors.primaryDark,
    };
    return `linear-gradient(135deg, ${palette.lighter} 0%, ${colors.primary} 50%, ${palette.darker} 100%)`;
  }, [colors.primary, colors.primaryDark]);

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          style={{ zIndex: 9999 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="relative overflow-hidden w-full max-w-md rounded-2xl"
            style={{ background: gradient }}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          >
            {/* Light effects (same language as the Live Mode modal) */}
            <div className="absolute top-0 right-0 -mt-12 -mr-12 w-48 h-48 bg-white opacity-5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-32 h-32 bg-white opacity-5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 px-8 py-12 flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-3xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                <OraryLogoLoader size={72} color={logoColor} />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={stepKey}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                >
                  {current.title && (
                    <h3 className="mt-7 text-2xl font-bold text-white tracking-tight">{current.title}</h3>
                  )}
                  {current.message && (
                    <p className="mt-2 text-sm text-white/80 leading-relaxed max-w-[16rem] mx-auto">{current.message}</p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default LogoLoaderModal;
