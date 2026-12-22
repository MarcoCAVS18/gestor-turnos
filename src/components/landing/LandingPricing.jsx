// src/components/landing/LandingPricing.jsx
// What's free and what Premium adds, with the real monthly price, so nobody
// has to sign up to find out. The price comes from the same constant the
// Premium screen and checkout use.

import { useTranslation } from 'react-i18next';
import { Check, Lock } from 'lucide-react';
import LandingSection from './LandingSection';
import GetStartedLink from '../ui/GetStartedLink';
import { PINK } from './landingFormat';
import { AUD_PRICE } from '../../services/currencyService';

const PlanList = ({ items, color }) => (
  <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
    {items.map((item) => (
      <li key={item} className="flex items-start gap-2">
        <Check size={16} strokeWidth={2.5} className="mt-0.5 flex-shrink-0" style={{ color }} aria-hidden="true" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

const LandingPricing = ({ lang }) => {
  const { t } = useTranslation();
  const free = t('landing.pricing.free.items', { returnObjects: true });
  const premium = t('landing.pricing.premium.items', { returnObjects: true });
  const privacy = t('landing.pricing.privacy.items', { returnObjects: true });
  const price = new Intl.NumberFormat(lang, { minimumFractionDigits: 2 }).format(AUD_PRICE);

  return (
    <LandingSection id="pricing" tone="white" title={t('landing.pricing.title')} subtitle={t('landing.pricing.subtitle')}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <h3 className="text-lg font-bold text-slate-900">{t('landing.pricing.free.name')}</h3>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">{t('landing.pricing.free.price')}</p>
          <p className="mt-1 text-sm text-slate-600">{t('landing.pricing.free.note')}</p>
          {Array.isArray(free) && <PlanList items={free} color="#475569" />}
        </div>

        <div className="rounded-2xl border-2 p-6 bg-white" style={{ borderColor: PINK }}>
          <h3 className="text-lg font-bold" style={{ color: PINK }}>{t('landing.pricing.premium.name')}</h3>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold text-slate-900 tabular-nums">A${price}</span>
            <span className="text-sm text-slate-600">{t('landing.pricing.premium.perMonth')}</span>
          </p>
          <p className="mt-1 text-sm text-slate-600">{t('landing.pricing.premium.note')}</p>
          {Array.isArray(premium) && <PlanList items={premium} color={PINK} />}
        </div>
      </div>

      {/* What happens with their data, payslips above all (MK-3) */}
      <div className="mt-6 rounded-2xl border border-slate-200 p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Lock size={15} aria-hidden="true" />
          {t('landing.pricing.privacy.title')}
        </h3>
        {Array.isArray(privacy) && (
          <ul className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-3">
            {privacy.map((item) => <li key={item}>{item}</li>)}
          </ul>
        )}
      </div>

      <div className="mt-8 flex flex-col items-center gap-2 text-center">
        <GetStartedLink
          className="inline-block rounded-xl px-6 py-3 font-semibold text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: PINK }}
          withIcon={false}
        >
          {t('landing.getStartedFree')}
        </GetStartedLink>
        <p className="text-xs text-slate-500">{t('landing.pricing.footnote')}</p>
      </div>
    </LandingSection>
  );
};

export default LandingPricing;
