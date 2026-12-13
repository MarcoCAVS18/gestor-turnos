// src/components/dashboard/SuggestedActionCard/index.jsx

import React, { useRef, useState } from 'react';
import { ThumbsUp, X } from 'lucide-react';
import { motion, useInView } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { flowingGradient } from '../../../utils/colorUtils';
import BaseAnnouncementCard from '../../cards/base/BaseAnnouncementCard';

const SuggestedActionCard = ({ onClose, className }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const navigate = useNavigate();

  const gradient = flowingGradient(colors.primary);

  // Scroll-triggered like animation
  const thumbRef = useRef(null);
  const isInView = useInView(thumbRef, { once: true, amount: 0.5 });
  const [hasPlayed, setHasPlayed] = useState(false);

  // Card-level hover state — drives the icon's hover animation
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = () => {
    navigate('/about#feedback');
    setTimeout(() => {
      const el = document.getElementById('feedback');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 300);
  };

  const handleClose = (e) => {
    e.stopPropagation();
    onClose?.();
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    // If the user hovers before the bounce completes, mark it done so that
    // after hover ends we go straight to the rocking loop instead of replaying.
    if (isInView && !hasPlayed) setHasPlayed(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  // Animation phases:
  // 0. Hover (card-level) → smooth spring tilt-up — priority over all other states
  // 1. Not in view yet   → static tilted pose
  // 2. Enters view       → "like" bounce: tilt back, spring up, settle
  // 3. After bounce      → gentle continuous rocking
  const getAnimate = () => {
    if (isHovered) return { rotate: -22, scale: 1.22 };
    if (!isInView && !hasPlayed) return { rotate: -12, scale: 1 };
    if (isInView && !hasPlayed) return {
      rotate: [-12, -40, 20, -28, 5, -12],
      scale:  [1,   1.45, 1.2, 1.35, 1.05, 1],
    };
    return { rotate: [-12, -8, -12] };
  };

  const getTransition = () => {
    if (isHovered) return { type: 'spring', stiffness: 320, damping: 10 };
    if (!isInView && !hasPlayed) return {};
    if (isInView && !hasPlayed) return {
      duration: 0.85,
      ease: 'easeOut',
      onComplete: () => setHasPlayed(true),
    };
    return { duration: 3, repeat: Infinity, ease: 'easeInOut' };
  };

  return (
    // Outer div captures card-level hover so the icon animates on full-card hover
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={className}
    >
      <BaseAnnouncementCard
        onClick={handleClick}
        gradient={gradient}
        className="cursor-pointer h-full"
        decorativeIcon={ThumbsUp}
      >
        {/* Compact row: it's a request, not content (UX-3) */}
        <div className="relative z-10 p-4 pr-12 flex items-center gap-4">
          {/* Like icon with scroll-triggered bounce + card-hover spring */}
          <motion.div
            ref={thumbRef}
            initial={{ rotate: -12, scale: 1 }}
            animate={getAnimate()}
            transition={getTransition()}
            className="flex-shrink-0"
          >
            <ThumbsUp size={30} className="text-white" strokeWidth={1.75} />
          </motion.div>
          <div className="min-w-0">
            <h3 className="text-white font-bold text-base leading-tight">
              {t('dashboard.suggestedAction.title')}
            </h3>
            <p className="text-white/85 text-sm leading-snug mt-0.5">
              {t('dashboard.suggestedAction.description')}
            </p>
          </div>
        </div>

        {/* Close button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label={t('common.close')}
          className="absolute top-1/2 -translate-y-1/2 right-3 z-20 w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
        >
          <X size={14} className="text-white" />
        </button>
      </BaseAnnouncementCard>
    </div>
  );
};

export default SuggestedActionCard;
