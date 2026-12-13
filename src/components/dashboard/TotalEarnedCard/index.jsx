// src/components/dashboard/TotalEarnedCard/index.jsx
// All-time total earned; flips to a note on how it's calculated. The greeting
// that used to live here moved to TodayCard (UX-3).

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../../../hooks/useThemeColors';
import Card from '../../ui/Card';
import AnimatedNumber from '../../ui/AnimatedNumber';

const TotalEarnedCard = ({ totalEarned, className = '' }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const timerRef = useRef(null);

  // Auto-flip every 10 seconds
  useEffect(() => {
    const startTimer = () => {
      timerRef.current = setInterval(() => {
        setShowDisclaimer(prev => !prev);
      }, 10000);
    };

    startTimer();

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // Reset timer on manual click
  const handleClick = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setShowDisclaimer(prev => !prev);
    timerRef.current = setInterval(() => {
      setShowDisclaimer(prev => !prev);
    }, 10000);
  };


  const variants = {
    initial: { opacity: 0, scale: 0.95, filter: 'blur(4px)' },
    animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
    exit: { opacity: 0, scale: 1.05, filter: 'blur(4px)' }
  };

  return (
    <Card
      className={`${className} cursor-pointer select-none overflow-hidden relative`}
      onClick={handleClick}
    >
      <AnimatePresence mode="wait" initial={false}>
        {!showDisclaimer ? (
          <motion.div
            key="main"
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25 }}
            className="flex flex-col h-full"
          >
            <div className="my-auto text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{t('dashboard.welcome.totalEarned')}</p>
              <p className="text-4xl font-bold" style={{ color: colors.primary }}>
                <AnimatedNumber value={totalEarned || 0} format="currency" highlight />
              </p>
            </div>

            {/* Info indicator */}
            <div className="absolute bottom-2 right-2 opacity-40">
              <Info size={14} className="text-gray-400" />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="disclaimer"
            variants={variants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25 }}
            className="flex flex-col h-full"
          >
            {/* Disclaimer content */}
            <div className="flex-1 flex flex-col justify-center text-center px-2">
              <div
                className="w-10 h-10 rounded-full mx-auto mb-3 flex items-center justify-center"
                style={{ backgroundColor: `${colors.primary}15` }}
              >
                <Info size={20} style={{ color: colors.primary }} />
              </div>

              <p className="text-base font-semibold text-gray-800 leading-snug">
                {t('dashboard.welcome.disclaimer')}
              </p>

              <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                {t('dashboard.welcome.disclaimerDesc')}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};

export default TotalEarnedCard;
