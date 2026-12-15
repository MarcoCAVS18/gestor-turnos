// src/components/onboarding/WelcomeFlow/FirstDeliveryStep.jsx
// First delivery job: which app and which vehicle. The job takes the app's
// name; tips and fuel tracking start with sensible defaults (editable later).

import { useTranslation } from 'react-i18next';
import { useIsMobile } from '../../../hooks/useIsMobile';
import PlatformSelector from '../../delivery/PlatformSelector';
import VehicleSelector from '../../delivery/VehicleSelector';

const FirstDeliveryStep = ({ draft, onChange }) => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const set = (field, value) => onChange({ ...draft, [field]: value });

  return (
    <div className="space-y-5">
      <PlatformSelector
        selectedPlatform={draft.platform}
        onPlatformSelect={(v) => set('platform', v)}
        isMobile={isMobile}
      />
      <VehicleSelector
        selectedVehicle={draft.vehicle}
        onVehicleSelect={(v) => set('vehicle', v)}
      />
      <p className="text-xs text-gray-500 dark:text-gray-400">{t('welcome.delivery.hint')}</p>
    </div>
  );
};

export default FirstDeliveryStep;
