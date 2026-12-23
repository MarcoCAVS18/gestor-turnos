// src/components/premium/HeroCard.jsx
// Price and trial up front, on Orary's flowing brand gradient (like the
// dashboard's cards) with gold as the Premium accent. On phones it also
// carries the call to action, which jumps to the checkout further down.

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Crown, ArrowDown } from 'lucide-react';
import { PREMIUM_COLORS, usePremium } from '../../contexts/PremiumContext';
import { AUD_PRICE } from '../../services/currencyService';
import { useThemeColors } from '../../hooks/useThemeColors';
import { flowingGradient } from '../../utils/colorUtils';
import { formatMoneyIn } from '../../utils/currency';

const HeroCard = ({ localPrice, checkoutId }) => {
  const { t } = useTranslation();
  const { hasUsedTrial } = usePremium();
  const colors = useThemeColors();

  const goToCheckout = () => {
    document.getElementById(checkoutId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      className="relative overflow-hidden rounded-2xl p-6 shadow-lg gradient-flow text-white"
      style={{ backgroundImage: flowingGradient(colors.primary) }}
    >
      <Crown className="absolute -right-6 -bottom-8 text-white/10" size={160} strokeWidth={1} style={{ transform: 'rotate(-15deg)' }} aria-hidden="true" />

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-11 h-11 rounded-xl flex items-center justify-center bg-white shadow-md">
            <Crown size={22} style={{ color: PREMIUM_COLORS.primary }} />
          </span>
          {!hasUsedTrial && (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: PREMIUM_COLORS.lighter, color: PREMIUM_COLORS.text }}>
              {t('premium.hero.freeTrial')}
            </span>
          )}
        </div>

        <h1 className="text-2xl font-bold">{t('premium.hero.unlockPremium')}</h1>

        <div className="mt-2 flex items-baseline gap-1.5 flex-wrap">
          {localPrice ? (
            <>
              <span className="text-4xl font-extrabold tabular-nums">~{localPrice.symbol}{localPrice.amount}</span>
              <span className="text-base text-white/80">{localPrice.currency}/{t('premium.hero.month')}</span>
              <span className="w-full text-xs text-white/70">{formatMoneyIn(AUD_PRICE, 'AUD')}/{t('premium.hero.month')}</span>
            </>
          ) : (
            <>
              <span className="text-4xl font-extrabold tabular-nums">{formatMoneyIn(AUD_PRICE, 'AUD', { currencyDisplay: 'narrowSymbol' })}</span>
              <span className="text-base text-white/80">AUD/{t('premium.hero.month')}</span>
            </>
          )}
        </div>

        <p className="mt-2 text-sm text-white/85">
          {hasUsedTrial
            ? t('premium.hero.noTrialDescription', { price: AUD_PRICE })
            : t('premium.hero.trialDescription', { price: AUD_PRICE })}
        </p>

        {checkoutId && (
          <button
            type="button"
            onClick={goToCheckout}
            className="lg:hidden mt-5 w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-xl font-semibold shadow-md active:scale-[0.98] transition-transform"
            style={{ backgroundColor: PREMIUM_COLORS.light, color: PREMIUM_COLORS.text }}
          >
            {hasUsedTrial ? t('premium.payment.subscribe') : t('premium.payment.startTrial')}
            <ArrowDown size={18} />
          </button>
        )}
      </div>
    </div>
  );
};

export default HeroCard;
