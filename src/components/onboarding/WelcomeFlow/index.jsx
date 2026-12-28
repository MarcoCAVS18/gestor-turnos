// src/components/onboarding/WelcomeFlow/index.jsx
// First-run flow: purpose → country → first job, then straight to the
// dashboard. Every step can be skipped (close button or "later"); anything
// not asked here is asked where it matters, or lives in Settings.

import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles } from 'lucide-react';
import BaseModal from '../../modals/base/BaseModal';
import Button from '../../ui/Button';
import SegmentedControl from '../../ui/SegmentedControl';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useWelcomeFlow } from '../../../hooks/useWelcomeFlow';
import { isCountrySupported, useHolidaysVersion } from '../../../services/holidayService';
import { isAustralianVisaCountry } from '../../../services/visaProfile';
import { guessDeviceCountry } from '../../../utils/guessCountry';
import { trackActivation } from '../../../utils/analytics';
import PurposeStep from './PurposeStep';
import CountryStep from './CountryStep';
import FirstWorkStep from './FirstWorkStep';
import FirstDeliveryStep from './FirstDeliveryStep';
import {
  EMPTY_WORK_DRAFT, isWorkDraftValid, toWorkData,
  EMPTY_DELIVERY_DRAFT, isDeliveryDraftValid, toDeliveryWorkData,
} from './workDraft';

const STEPS = ['purpose', 'country', 'work'];

const WelcomeFlow = () => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { isOpen, finish } = useWelcomeFlow();

  const [stepIndex, setStepIndex] = useState(0);
  // Nothing picked up front: the user says what they came for
  const [purposes, setPurposes] = useState([]);
  const [visaYear, setVisaYear] = useState(1);
  const [location, setLocation] = useState({ country: null, region: null });
  const [locationTouched, setLocationTouched] = useState(false);
  const [draft, setDraft] = useState(EMPTY_WORK_DRAFT);
  const [deliveryDraft, setDeliveryDraft] = useState(EMPTY_DELIVERY_DRAFT);
  const [kindChoice, setKindChoice] = useState(null);

  const step = STEPS[stepIndex];
  const withVisa = purposes.includes('visa') && isAustralianVisaCountry(location.country);

  // First job kind: delivery only when delivery was picked without hourly
  // shifts; with both, the user switches between the two forms.
  const canPickKind = purposes.includes('delivery') && purposes.includes('shifts');
  const defaultKind = purposes.includes('delivery') && !purposes.includes('shifts') ? 'delivery' : 'regular';
  const kind = canPickKind ? (kindChoice || defaultKind) : defaultKind;
  const canCreateWork = kind === 'delivery' ? isDeliveryDraftValid(deliveryDraft) : isWorkDraftValid(draft);

  // Device guess, computed once when the flow opens
  // The country list comes with date-holidays, loaded when the flow opens
  const holidaysVersion = useHolidaysVersion(isOpen);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- holidaysVersion: guess again once loaded
  const guessedCountry = useMemo(() => (isOpen ? guessDeviceCountry(isCountrySupported) : null), [isOpen, holidaysVersion]);
  useEffect(() => {
    if (guessedCountry && !locationTouched) setLocation({ country: guessedCountry, region: null });
  }, [guessedCountry, locationTouched]);

  useEffect(() => {
    if (isOpen) trackActivation('onboarding_step', { step });
  }, [isOpen, step]);

  const buildWork = () => {
    if (!canCreateWork) return null;
    return kind === 'delivery'
      ? { kind, data: toDeliveryWorkData(deliveryDraft) }
      : { kind, data: toWorkData(draft, { color: colors.primary, withVisa }) };
  };

  // Closed before the country step: visa people work in Australia, anyone
  // else gets the country of their time zone (never the language guess).
  // Without a country there are no holidays and no visa tools.
  const sawCountry = stepIndex >= STEPS.indexOf('country');
  const unconfirmedCountry = () => (purposes.includes('visa')
    ? 'AU'
    : guessDeviceCountry(isCountrySupported, { timeZoneOnly: true }));
  const end = (withWork) => finish({
    purposes,
    visaYear: purposes.includes('visa') ? visaYear : null,
    country: sawCountry ? location.country : unconfirmedCountry(),
    region: sawCountry ? location.region : null,
    work: withWork ? buildWork() : null,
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
  const canGoOn = isLast ? canCreateWork : step !== 'purpose' || purposes.length > 0;
  const workTitleKey = step === 'work' && kind === 'delivery' ? 'delivery' : step;

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={() => end(false)}
      title={t(`welcome.${workTitleKey}.title`)}
      subtitle={`${stepIndex + 1}/${STEPS.length} · ${t(`welcome.${workTitleKey}.subtitle`)}`}
      icon={Sparkles}
      maxWidth="md"
      variant="sheet"
      footer={(
        <div className="flex items-center gap-3">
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
              disabled={!canGoOn}
              themeColor={colors.primary}
            >
              {isLast ? t('welcome.start') : t('welcome.next')}
            </Button>
          </div>
        </div>
      )}
    >
      <div className="pt-3">
        {step === 'purpose' && (
          <PurposeStep value={purposes} onChange={setPurposes} visaYear={visaYear} onVisaYearChange={setVisaYear} />
        )}
        {step === 'country' && (
          <CountryStep country={location.country} region={location.region} onChange={changeLocation} />
        )}
        {step === 'work' && (
          <div className="space-y-5">
            {canPickKind && (
              <SegmentedControl
                ariaLabel={t('welcome.kind.label')}
                value={kind}
                onChange={setKindChoice}
                options={[
                  { value: 'regular', label: t('welcome.kind.regular') },
                  { value: 'delivery', label: t('welcome.kind.delivery') },
                ]}
              />
            )}
            {kind === 'delivery'
              ? <FirstDeliveryStep draft={deliveryDraft} onChange={setDeliveryDraft} />
              : <FirstWorkStep draft={draft} onChange={setDraft} withVisa={withVisa} country={location.country} />}
          </div>
        )}
      </div>
    </BaseModal>
  );
};

export default WelcomeFlow;
