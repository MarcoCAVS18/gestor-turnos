// src/components/ui/RotatingSlides/index.jsx
// Shows one slide at a time and moves to the next on its own (useRotatingIndex),
// for cards with more numbers and text than fit on a phone. Tapping the area
// shows the next slide; the dots pick one. Hover or focus pauses it.
//
// slides: [{ key, label, content }]: `label` names the slide for the dots.

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useRotatingIndex } from '../../../hooks/useRotatingIndex';

const RotatingSlides = ({ slides, interval, color, minHeight = 96, className = '' }) => {
  const { t } = useTranslation();
  const [paused, setPaused] = useState(false);
  const { index, goTo, next } = useRotatingIndex(slides.length, { interval, paused });
  const slide = slides[index];
  if (!slide) return null;

  const pause = () => setPaused(true);
  const resume = () => setPaused(false);

  return (
    <div
      className={className}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={resume}
    >
      <div
        className={`relative overflow-hidden ${slides.length > 1 ? 'cursor-pointer select-none' : ''}`}
        style={{ minHeight }}
        onClick={next}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide.key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {slide.content}
          </motion.div>
        </AnimatePresence>
      </div>

      {slides.length > 1 && (
        <div className="flex justify-center gap-1 mt-2">
          {slides.map((s, i) => (
            <button
              key={s.key}
              type="button"
              onClick={() => goTo(i)}
              aria-label={t('common.showSlide', { label: s.label })}
              aria-current={i === index ? 'true' : undefined}
              className="p-1.5 rounded-full"
            >
              <span
                className={`block h-1.5 rounded-full transition-all ${i === index ? 'w-4' : 'w-1.5 bg-gray-300 dark:bg-slate-600'}`}
                style={i === index ? { backgroundColor: color } : undefined}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default RotatingSlides;
