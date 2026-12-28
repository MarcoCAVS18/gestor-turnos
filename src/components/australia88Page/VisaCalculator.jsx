// src/components/australia88Page/VisaCalculator.jsx
// Try-it calculator: days worked + total hours per week → visa days, with the
// same method as australia88Service. Shows progress to the second-visa goal
// and, once it's reached, to the third-year one (counted separately).

import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, CheckCircle } from 'lucide-react';
import {
  SECOND_VISA_DAYS, SECOND_VISA_DAYS_LEGACY, YEAR2_TARGET_DAYS, isSecondVisaTransitionOpen,
  estimateVisaDaysFromWeekTotals, roundVisaDays,
} from '../../services/australia88Service';
import { useFormatDecimal } from '../../hooks/useFormatDecimal';
import AnimatedNumber from '../ui/AnimatedNumber';
import ProgressBar from '../ui/ProgressBar';
import { APP_PINK } from '../landing/AppPreview';
import { PINK } from '../landing/landingFormat';

const INPUT_CLASS = 'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-pink-300 bg-white';

const Goal = ({ label, value, max, color, reachedText, fmt }) => (
  <div>
    <div className="flex justify-between text-xs text-slate-500 mb-1.5">
      <span>{label}</span>
      <span className="tabular-nums">{fmt(Math.min(value, max))} / {max}</span>
    </div>
    <ProgressBar value={(value / max) * 100} color={color} height="h-2.5" />
    {value >= max && (
      <p className="text-xs font-semibold mt-1.5 flex items-center gap-1" style={{ color: PINK }}>
        <CheckCircle size={12} />
        {reachedText}
      </p>
    )}
  </div>
);

const VisaCalculator = () => {
  const { t } = useTranslation();
  const fmt = useFormatDecimal();
  const [weeks, setWeeks] = useState([{ id: 1, days: '', hours: '' }]);
  const nextId = useRef(2);

  const update = (id, field, value) => setWeeks((prev) => prev.map((w) => (w.id === id ? { ...w, [field]: value } : w)));
  const setDays = (id, val) => { if (val === '' || /^[0-7]$/.test(val)) update(id, 'days', val); };
  const setHours = (id, val) => {
    const cleaned = val.replace(',', '.');
    if (cleaned === '' || /^\d{0,3}(\.\d{0,2})?$/.test(cleaned)) update(id, 'hours', cleaned);
  };

  // null until both fields are filled in
  const weekVisaDays = (w) => (w.days === '' || w.hours === ''
    ? null
    : estimateVisaDaysFromWeekTotals(parseInt(w.days, 10), parseFloat(w.hours)));

  const totalDays = roundVisaDays(weeks.reduce((sum, w) => sum + (weekVisaDays(w) || 0), 0));
  const reachedYear2 = totalDays >= SECOND_VISA_DAYS;
  // Until 28 Feb 2027, 88 days still work if lodged by then: a note, not a goal.
  const legacyReached = !reachedYear2 && totalDays >= SECOND_VISA_DAYS_LEGACY && isSecondVisaTransitionOpen();
  // Third-year days are a separate count on the 2nd visa: only days beyond the
  // second-visa goal go toward it (never cumulative).
  const year3Days = roundVisaDays(Math.max(0, totalDays - SECOND_VISA_DAYS));

  return (
    <div className="space-y-5">
      <AnimatePresence initial={false}>
        {weeks.map((week, idx) => {
          const visaDays = weekVisaDays(week);
          return (
            <motion.div
              key={week.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl bg-slate-50 p-4"
            >
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t('australia88Page.demo.weekLabel')} {idx + 1}
                </span>
                <div className="flex items-center gap-2">
                  {visaDays !== null && (
                    <span
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold ${visaDays > 0 ? 'bg-pink-50' : 'bg-slate-100 text-slate-500'}`}
                      style={visaDays > 0 ? { color: PINK } : undefined}
                    >
                      +{fmt(visaDays)} {visaDays === 1 ? t('australia88Page.demo.visaDays') : t('australia88Page.demo.visaDaysPlural')}
                    </span>
                  )}
                  {weeks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setWeeks((prev) => prev.filter((w) => w.id !== week.id))}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                      aria-label={t('australia88Page.demo.removeWeek')}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs text-slate-500 mb-1">{t('australia88Page.demo.daysLabel')}</span>
                  <input
                    type="number" inputMode="numeric" min="0" max="7" step="1"
                    value={week.days}
                    onChange={(e) => setDays(week.id, e.target.value)}
                    placeholder={t('australia88Page.demo.daysPlaceholder')}
                    className={INPUT_CLASS}
                  />
                </label>
                <label className="block">
                  <span className="block text-xs text-slate-500 mb-1">{t('australia88Page.demo.hoursLabel')}</span>
                  <input
                    type="number" inputMode="decimal" min="0" max="168" step="0.5"
                    value={week.hours}
                    onChange={(e) => setHours(week.id, e.target.value)}
                    placeholder={t('australia88Page.demo.hoursPlaceholder')}
                    className={INPUT_CLASS}
                  />
                </label>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setWeeks((prev) => [...prev, { id: nextId.current++, days: '', hours: '' }])}
        className="flex items-center gap-2 text-sm font-semibold transition-opacity hover:opacity-70"
        style={{ color: PINK }}
      >
        <Plus size={15} />
        {t('australia88Page.demo.addWeek')}
      </button>

      {totalDays > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="pt-5 border-t border-slate-100 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">{t('australia88Page.demo.totalDays')}</span>
            <span className="text-2xl font-bold" style={{ color: PINK }}><AnimatedNumber value={totalDays} format="days" highlight /></span>
          </div>
          <Goal
            label={t('australia88Page.demo.progress88', { days: SECOND_VISA_DAYS })}
            value={totalDays}
            max={SECOND_VISA_DAYS}
            color={APP_PINK}
            fmt={fmt}
            reachedText={t('australia88Page.demo.milestone88', { days: SECOND_VISA_DAYS })}
          />
          {legacyReached && (
            <p className="text-xs text-slate-600">{t('australia88Page.demo.legacyNote', { days: SECOND_VISA_DAYS_LEGACY })}</p>
          )}
          {reachedYear2 && (
            <Goal
              label={t('australia88Page.demo.progress176')}
              value={year3Days}
              max={YEAR2_TARGET_DAYS}
              color={APP_PINK}
              fmt={fmt}
              reachedText={t('australia88Page.demo.milestone176')}
            />
          )}
        </motion.div>
      )}
    </div>
  );
};

export default VisaCalculator;
