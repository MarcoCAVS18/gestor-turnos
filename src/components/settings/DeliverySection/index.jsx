// src/components/settings/DeliverySection/index.jsx
// Delivery mode: the row shows on/off and opens its detail: the switch, what
// changes when it's turned on or off, and the platforms (veiled while off).

import { Truck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../../contexts/AppContext';
import SettingsRow, { SettingsSwitchLine } from '../SettingsRow';
import DeliveryPlatformsSection from '../DeliveryPlatformsSection';
import logger from '../../../utils/logger';

const ENABLE_POINTS = ['enablePoint1', 'enablePoint2', 'enablePoint3', 'enablePoint4'];
const DISABLE_POINTS = ['disablePoint1', 'disablePoint2'];

const DeliverySection = () => {
  const { t } = useTranslation();
  const { deliveryEnabled, savePreferences } = useApp();

  const handleToggle = async (value) => {
    try {
      await savePreferences({ deliveryEnabled: value });
    } catch (error) {
      logger.error('Error changing delivery setting:', error);
    }
  };

  const points = deliveryEnabled ? DISABLE_POINTS : ENABLE_POINTS;

  return (
    <SettingsRow
      icon={Truck}
      title={t('settings.delivery.title')}
      description={t('settings.delivery.subtitle')}
      value={deliveryEnabled ? t('settings.rows.on') : t('settings.rows.off')}
      detail={(
        <div className="space-y-4">
          <SettingsSwitchLine label={t('settings.delivery.title')} checked={deliveryEnabled} onChange={handleToggle} />
          {/* Always visible; while delivery is off they're veiled and locked,
              like Orary's other locked options (dark theme without Premium) */}
          <div className="relative">
            <div
              className={`transition-all duration-300 ${deliveryEnabled ? '' : 'opacity-40 blur-[1px] grayscale select-none'}`}
              inert={!deliveryEnabled}
              aria-hidden={!deliveryEnabled}
            >
              <DeliveryPlatformsSection />
            </div>
            {!deliveryEnabled && (
              <p className="absolute inset-0 flex items-center justify-center text-center px-4">
                <span className="px-3 py-1.5 rounded-full bg-white/90 dark:bg-slate-800/90 shadow-sm text-xs font-medium text-gray-600 dark:text-gray-300">
                  {t('settings.rows.platformsOff')}
                </span>
              </p>
            )}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            <p className="font-semibold text-gray-600 dark:text-gray-300 mb-1">
              {t(deliveryEnabled ? 'settings.delivery.whatIfDisable' : 'settings.delivery.whatIfEnable')}
            </p>
            {deliveryEnabled && <p className="mb-1">{t('settings.delivery.disableInfo')}</p>}
            <ul className="list-disc pl-4 space-y-1">
              {points.map((key) => <li key={key} dangerouslySetInnerHTML={{ __html: t(`settings.delivery.${key}`) }} />)}
            </ul>
          </div>
        </div>
      )}
    />
  );
};

export default DeliverySection;
