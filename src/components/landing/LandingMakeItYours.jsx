// src/components/landing/LandingMakeItYours.jsx
// The light-hearted break in the page: pick one of the app's accent colours
// and light/dark, and a dashboard card restyles itself on the spot. The
// section's own background picks up the colour too.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ensureContrast } from '../../utils/colorUtils';
import { Calendar, Check, Sparkles } from 'lucide-react';
import StatTile from '../ui/StatTile';
import ProgressBar from '../ui/ProgressBar';
import AppPreview, { APP_PINK } from './AppPreview';
import { money, hours } from './landingFormat';
import { ACCENT_COLORS } from '../../constants/colors';

const LandingMakeItYours = ({ lang }) => {
  const { t } = useTranslation();
  const [accent, setAccent] = useState(APP_PINK);
  const [dark, setDark] = useState(false);

  return (
    <section
      id="make-it-yours"
      className="px-5 py-16 sm:py-24 transition-colors duration-500"
      style={{ backgroundColor: `${accent}14` }}
    >
      <div className="max-w-5xl mx-auto grid gap-10 md:grid-cols-2 md:items-center">
        <div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            {t('landing.makeItYours.title')}
          </h2>
          <p className="mt-3 text-slate-700 leading-relaxed">{t('landing.makeItYours.text')}</p>

          <p className="mt-8 text-sm font-medium text-slate-700">{t('landing.makeItYours.pickColor')}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            {ACCENT_COLORS.map((c) => {
              const active = c.value === accent;
              return (
                <button
                  key={c.value}
                  type="button"
                  aria-label={c.name}
                  aria-pressed={active}
                  onClick={() => setAccent(c.value)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm transition-transform duration-200 hover:scale-110 ${active ? 'scale-110 ring-4 ring-white' : ''}`}
                  style={{ backgroundColor: c.value }}
                >
                  {active && <Check size={18} strokeWidth={3} className="text-white" />}
                </button>
              );
            })}
          </div>

          <div className="mt-6 inline-flex rounded-full bg-white p-1 shadow-sm" role="group" aria-label={t('landing.makeItYours.theme')}>
            {[false, true].map((isDark) => (
              <button
                key={String(isDark)}
                type="button"
                aria-pressed={dark === isDark}
                onClick={() => setDark(isDark)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${dark === isDark ? 'text-white' : 'text-slate-600 hover:text-slate-900'}`}
                style={dark === isDark ? { backgroundColor: ensureContrast(accent) } : undefined}
              >
                {t(isDark ? 'landing.makeItYours.dark' : 'landing.makeItYours.light')}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">{t('landing.makeItYours.darkNote')}</p>
        </div>

        <div className="relative">
          <span className="absolute -top-3 -right-2 z-10 rotate-6 inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white shadow-md">
            <Sparkles size={12} />
            {t('landing.makeItYours.soon')}
          </span>
          <AppPreview icon={Calendar} title={t('dashboard.thisWeek.title')} accent={accent} dark={dark}>
            <div className="flex gap-2">
              <StatTile className="flex-1" label={t('dashboard.thisWeek.earned')} color={accent}>{money(lang, 888.75)}</StatTile>
              <StatTile className="flex-1" label={t('dashboard.thisWeek.hours')}>{hours(lang, 31.5)}</StatTile>
            </div>
            <ProgressBar value={79} color={accent} />
            <p className="text-sm text-gray-500 dark:text-gray-400">{t('landing.makeItYours.goal')}</p>
          </AppPreview>
        </div>
      </div>
    </section>
  );
};

export default LandingMakeItYours;
