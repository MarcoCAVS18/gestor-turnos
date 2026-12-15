// src/components/onboarding/WelcomeFlow/index.jsx
// First-run flow: purpose → country → first job, then straight to the
// dashboard. Every step can be skipped (close button or "later"); anything
// not asked here is asked where it matters, or lives in Settings.

import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles } from 'lucide-react';
import BaseModal from '../../modals/base/BaseModal';
import Button from '../../ui/Button';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useWelcomeFlow } from '../../../hooks/useWelcomeFlow';
import { isCountrySupported } from '../../../services/holidayService';
import { guessDeviceCountry } from '../../../utils/guessCountry';
import { trackActivation } from '../../../utils/analytics';
import PurposeStep from './PurposeStep';
import CountryStep from './CountryStep';
import FirstWorkStep from './FirstWorkStep';
import { EMPTY_WORK_DRAFT, isWorkDraftValid, toWorkData } from './workDraft';

const STEPS = ['purpose', 'country', 'work'];

const WelcomeFlow = () => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { isOpen, finish } = useWelcomeFlow();

  const [stepIndex, setStepIndex] = useState(0);
  const [purposes, setPurposes] = useState(['shifts']);
  const [location, setLocation] = useState({ country: null, region: null });
  const [locationTouched, setLocationTouched] = useState(false);
  const [draft, setDraft] = useState(EMPTY_WORK_DRAFT);

  const step = STEPS[stepIndex];
  const withVisa = purposes.includes('visa') && location.country === 'AU';
  const canCreateWork = isWorkDraftValid(draft);

  // Device guess, computed once when the flow opens
  const guessedCountry = useMemo(() => (isOpen ? guessDeviceCountry(isCountrySupported) : null), [isOpen]);
  useEffect(() => {
    if (guessedCountry && !locationTouched) setLocation({ country: guessedCountry, region: null });
  }, [guessedCountry, locationTouched]);

  useEffect(() => {
    if (isOpen) trackActivation('onboarding_step', { step });
  }, [isOpen, step]);

  // Closed before the country step: visa people work in Australia, anyone
  // else gets the country of their time zone (never the language guess).
  // Without a country there are no holidays and no visa tools.
  const sawCountry = stepIndex >= STEPS.indexOf('country');
  const unconfirmedCountry = () => (purposes.includes('visa')
    ? 'AU'
    : guessDeviceCountry(isCountrySupported, { timeZoneOnly: true }));
  const end = (withWork) => finish({
    purposes,
    country: sawCountry ? location.country : unconfirmedCountry(),
    region: sawCountry ? location.region : null,
    work: withWork && canCreateWork ? toWorkData(draft, { color: colors.primary, withVisa }) : null,
    endedAt: step,
  });

  const next = () => {
    // Choosing the visa means working in Australia, unless the user picks otherwise
    if (step === 'purpose' && purposes.includes('visa') && !locationTouched) {
      setLocation((prev) => (prev.country === 'AU' ? prev : { country: 'AU', region: null }));
    }
    setStepIndex((i) => i + 1);
  };

  const changeLocation = (value) => {
    setLocationTouched(true);
    setLocation(value);
  };

  const isLast = stepIndex === STEPS.length - 1;

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={() => end(false)}
      title={t(`welcome.${step}.title`)}
      subtitle={`${stepIndex + 1}/${STEPS.length} · ${t(`welcome.${step}.subtitle`)}`}
      icon={Sparkles}
      maxWidth="md"
      variant="sheet"
    >
      <div className="pt-3">
        {step === 'purpose' && <PurposeStep value={purposes} onChange={setPurposes} />}
        {step === 'country' && (
          <CountryStep country={location.country} region={location.region} onChange={changeLocation} />
        )}
        {step === 'work' && <FirstWorkStep draft={draft} onChange={setDraft} withVisa={withVisa} country={location.country} />}
      </div>

      <div className="flex items-center gap-3 mt-6">
        {stepIndex > 0 && (
          <Button variant="ghost" onClick={() => setStepIndex((i) => i - 1)}>
            {t('welcome.back')}
          </Button>
        )}
        <div className="ml-auto flex items-center gap-3">
          {isLast && (
            <button
              type="button"
              onClick={() => end(false)}
              className="text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              {t('welcome.later')}
            </button>
          )}
          <Button
            onClick={isLast ? () => end(true) : next}
            disabled={isLast && !canCreateWork}
            themeColor={colors.primary}
          >
            {isLast ? t('welcome.start') : t('welcome.next')}
          </Button>
        </div>
      </div>
    </BaseModal>
  );
};

export default WelcomeFlow;
