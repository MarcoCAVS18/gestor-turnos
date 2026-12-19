// src/components/landing/LandingCalculator.jsx
// One-shift calculator that works without an account: hours × rate × the
// day's penalty rate, the same sum Orary does for every shift.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import LandingSection from './LandingSection';
import { PINK, money } from './landingFormat';

// Typical Australian casual hospitality multipliers, shown as an example
const DAYS = [
  { key: 'weekday', mult: 1 },
  { key: 'saturday', mult: 1.25 },
  { key: 'sunday', mult: 1.5 },
  { key: 'holiday', mult: 2.25 },
];

const toNumber = (value) => {
  const n = parseFloat(String(value).replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

const Field = ({ label, value, onChange, step, max }) => (
  <label className="block">
    <span className="text-sm font-medium text-slate-700">{label}</span>
    <input
      type="number"
      inputMode="decimal"
      min="0"
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-lg tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-pink-300"
    />
  </label>
);

const LandingCalculator = ({ lang }) => {
  const { t } = useTranslation();
  const [rate, setRate] = useState('30');
  const [hours, setHours] = useState('8');
  const [day, setDay] = useState('saturday');
  const { mult } = DAYS.find((d) => d.key === day);
  const pay = toNumber(rate) * toNumber(hours) * mult;

  return (
    <LandingSection id="calculator" title={t('landing.calculator.title')} subtitle={t('landing.calculator.subtitle')}>
      <div className="grid gap-6 md:grid-cols-[1fr_minmax(0,20rem)] md:items-start">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label={t('landing.calculator.rate')} value={rate} onChange={setRate} step="0.5" max="1000" />
            <Field label={t('landing.calculator.hours')} value={hours} onChange={setHours} step="0.25" max="24" />
          </div>
          <fieldset>
            <legend className="text-sm font-medium text-slate-700">{t('landing.calculator.day')}</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {DAYS.map((d) => {
                const active = d.key === day;
                return (
                  <button
                    key={d.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDay(d.key)}
                    className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${active ? 'text-white' : 'border-slate-300 text-slate-700 hover:bg-slate-50'}`}
                    style={active ? { backgroundColor: PINK, borderColor: PINK } : undefined}
                  >
                    {t(`landing.calculator.days.${d.key}`)}
                    {d.mult !== 1 && <span className={active ? 'text-white/80' : 'text-slate-400'}> ×{d.mult}</span>}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <p className="text-xs leading-relaxed text-slate-500">{t('landing.calculator.note')}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center" aria-live="polite">
          <p className="text-sm text-slate-500">{t('landing.calculator.result')}</p>
          <p className="mt-1 text-4xl font-bold tabular-nums" style={{ color: PINK }}>{money(lang, pay)}</p>
          <p className="mt-2 text-xs tabular-nums text-slate-500">
            {t('landing.calculator.breakdown', { hours: toNumber(hours), rate: money(lang, toNumber(rate)), mult })}
          </p>
        </div>
      </div>
    </LandingSection>
  );
};

export default LandingCalculator;
