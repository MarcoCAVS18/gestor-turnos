// src/components/onboarding/WelcomeFlow/CountryStep.jsx
// Where the user works: drives public holidays (and Australia's visa tools).
// Prefilled from the device time zone, so no location permission is asked.

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin } from 'lucide-react';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { getAvailableCountries, getAvailableRegions, useHolidaysVersion } from '../../../services/holidayService';
import { getInputClasses } from '../../forms/base/BaseForm';

const labelClass = 'block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1';

const CountryStep = ({ country, region, onChange }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const isMobile = useIsMobile();
  const holidaysVersion = useHolidaysVersion();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- holidaysVersion: lists fill in once loaded
  const countries = useMemo(() => getAvailableCountries(), [holidaysVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- same
  const regions = useMemo(() => getAvailableRegions(country), [country, holidaysVersion]);
  const inputClass = getInputClasses(isMobile);
  const ringStyle = { '--tw-ring-color': colors.primary };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="welcome-country" className={labelClass}>{t('welcome.country.countryLabel')}</label>
        <select
          id="welcome-country"
          value={country || ''}
          onChange={(e) => onChange({ country: e.target.value || null, region: null })}
          className={inputClass}
          style={ringStyle}
        >
          <option value="">{t('welcome.country.countryPlaceholder')}</option>
          {countries.map(({ code, name }) => (
            <option key={code} value={code}>{name}</option>
          ))}
        </select>
      </div>

      {regions.length > 0 && (
        <div>
          <label htmlFor="welcome-region" className={labelClass}>{t('welcome.country.regionLabel')}</label>
          <select
            id="welcome-region"
            value={region || ''}
            onChange={(e) => onChange({ country, region: e.target.value || null })}
            className={inputClass}
            style={ringStyle}
          >
            <option value="">{t('welcome.country.regionPlaceholder')}</option>
            {regions.map(({ code, name }) => (
              <option key={code} value={code}>{name}</option>
            ))}
          </select>
        </div>
      )}

      <p className="flex items-start gap-1.5 text-xs text-gray-500 dark:text-gray-400">
        <MapPin size={13} className="flex-shrink-0 mt-0.5" style={{ color: colors.primary }} />
        <span>{t('welcome.country.hint')}</span>
      </p>
    </div>
  );
};

export default CountryStep;
