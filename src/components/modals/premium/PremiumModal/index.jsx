// src/components/modals/premium/PremiumModal/index.jsx
// Modal to inform users about Premium benefits and invite them to upgrade
// Features: Animated gradient shimmer effect, app logo decoration

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Crown, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Flex from '../../../ui/Flex';
import Button from '../../../ui/Button';
import { useIsMobile } from '../../../../hooks/useIsMobile';
import { PREMIUM_COLORS } from '../../../../contexts/PremiumContext';
import { PREMIUM_BENEFIT_KEYS } from '../../../premium/constants';

// Circular reflection animation styles
const reflectionStyles = `
  @keyframes premiumReflection {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
`;


const PremiumModal = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const handleLetsGo = () => {
    onClose();
    navigate('/premium');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {/* Inject circular reflection animation */}
      <style>{reflectionStyles}</style>

      <Flex
        variant="center"
        className="fixed inset-0 bg-black/60 backdrop-blur-sm p-4"
        style={{ zIndex: 9999 }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          className={`
            relative flex flex-col overflow-hidden max-h-[calc(100dvh-2rem)] w-full rounded-2xl
            ${isMobile ? 'max-w-none mx-2' : 'max-w-md'}
          `}
          style={{
            background: `linear-gradient(
              135deg,
              ${PREMIUM_COLORS.lighter} 0%,
              ${PREMIUM_COLORS.light} 35%,
              ${PREMIUM_COLORS.primary} 100%
            )`,
          }}
        >
          {/* The decorations are bigger than the card. They sit outside the
              scrolling list: inside it they stretched the scroll to twice the content. */}
          {/* Decorative background logo */}
          <img
            src="/assets/SVG/logo.svg"
            alt=""
            className="absolute -right-32 -bottom-32 opacity-[0.06] pointer-events-none"
            style={{
              width: '420px',
              height: '420px',
              transform: 'rotate(-15deg)',
              filter: 'grayscale(100%)',
            }}
          />

          {/* Circular rotating reflection */}
          <div
            className="absolute pointer-events-none"
            style={{
              width: '200%',
              height: '200%',
              top: '-50%',
              left: '-50%',
              background: 'conic-gradient(from 0deg, transparent 0deg, rgba(255,255,255,0.15) 60deg, transparent 120deg, transparent 360deg)',
              animation: 'premiumReflection 8s linear infinite',
            }}
          />

          {/* Light effects */}
          <div
            className="absolute top-0 right-0 -mt-16 -mr-16 w-56 h-56 rounded-full blur-3xl pointer-events-none"
            style={{ backgroundColor: 'white', opacity: 0.15 }}
          />
          <div
            className="absolute bottom-0 left-0 -mb-16 -ml-16 w-40 h-40 rounded-full blur-3xl pointer-events-none"
            style={{ backgroundColor: 'white', opacity: 0.1 }}
          />

          {/* Header */}
          <div className="relative z-10 flex items-start justify-between gap-4 px-6 pt-6 pb-4">
            <div className="min-w-0" style={{ color: PREMIUM_COLORS.text }}>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                <Crown size={16} aria-hidden="true" />
                Premium
              </p>
              <h2 className="text-2xl font-bold leading-tight">{t('premium.modal.title')}</h2>
              <p className="mt-2 text-sm" dangerouslySetInnerHTML={{ __html: t('premium.modal.subtitle') }} />
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('common.close')}
              className="flex-shrink-0 rounded-xl bg-black/5 p-2 transition-colors hover:bg-black/10"
            >
              <X size={20} style={{ color: PREMIUM_COLORS.text }} />
            </button>
          </div>

          {/* Benefits: the only part that scrolls, on very short screens */}
          <ul className="relative z-10 min-h-0 flex-1 overflow-y-auto px-6" style={{ color: PREMIUM_COLORS.text }}>
            {PREMIUM_BENEFIT_KEYS.map(({ key, icon: Icon }) => (
              <li key={key} className="flex items-start gap-3 border-t border-black/10 py-2.5">
                <Icon size={18} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{t(`premium.benefits.${key}`)}</p>
                  <p className="text-xs opacity-80">{t(`premium.benefits.${key}Desc`)}</p>
                </div>
              </li>
            ))}
          </ul>

          {/* CTA: always in view */}
          <div className="relative z-10 px-6 pt-4 pb-6">
            <Button
              onClick={handleLetsGo}
              variant="secondary"
              bgColor={PREMIUM_COLORS.text}
              textColor="#ffffff"
              size="lg"
              icon={ArrowRight}
              iconPosition="right"
              className="w-full"
            >
              {t('premium.modal.ctaButton')}
            </Button>
          </div>
        </motion.div>
      </Flex>
    </AnimatePresence>
  );
};

export default PremiumModal;
