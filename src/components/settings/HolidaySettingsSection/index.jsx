// src/components/settings/HolidaySettingsSection/index.jsx
// Country and state/region rows: they set public holidays, the default
// currency and (in Australia) the visa tools. "Use my location" fills both.
// Saves by itself.

import { useState, useEffect, useMemo } from 'react';
import { Globe, Map, LocateFixed, Loader } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../../contexts/AppContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useAutoSave } from '../../../hooks/useAutoSave';
import SettingsRow, { SettingsSelect } from '../SettingsRow';
import {
  getAvailableCountries,
  getAvailableRegions,
  useHolidaysVersion,
  detectUserLocation,
  isCountrySupported
} from '../../../services/holidayService';
import logger from '../../../utils/logger';

const LOCATION_ERRORS = { 1: 'locationDenied', 2: 'locationUnavailable', 3: 'locationTimeout' };

const HolidaySettingsSection = () => {
  const { t } = useTranslation();
  const { holidayCountry, holidayRegion, savePreferences } = useApp();
  const colors = useThemeColors();

  const [country, setCountry] = useState(holidayCountry || '');
  const [region, setRegion] = useState(holidayRegion || '');
  const [detecting, setDetecting] = useState(false);
  const [locationError, setLocationError] = useState(null);

  const holidaysVersion = useHolidaysVersion();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- holidaysVersion: lists fill in once loaded
  const countries = useMemo(() => getAvailableCountries(), [holidaysVersion]);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- same
  const regions = useMemo(() => (country ? getAvailableRegions(country) : []), [country, holidaysVersion]);

  useEffect(() => {
    setCountry(holidayCountry || '');
    setRegion(holidayRegion || '');
  }, [holidayCountry, holidayRegion]);

  const status = useAutoSave({ country, region }, {
    isDirty: country !== (holidayCountry || '') || region !== (holidayRegion || ''),
    delay: 300,
    save: (v) => savePreferences({
      useAutoHolidays: !!v.country,
      holidayCountry: v.country || null,
      holidayRegion: v.region || null,
    }),
  });

  const changeCountry = (code) => {
    setCountry(code);
    // A region only makes sense inside its country
    if (!getAvailableRegions(code).some((r) => r.code === region)) setRegion('');
  };

  const useLocation = async () => {
    setLocationError(null);
    setDetecting(true);
    try {
      const location = await detectUserLocation();
      if (location.country && isCountrySupported(location.country)) {
        setCountry(location.country);
        setRegion(location.region || '');
      } else {
        setLocationError(t('settings.holidays.locationNotSupported'));
      }
    } catch (error) {
      logger.error('Error detecting location:', error);
      setLocationError(t(`settings.holidays.${LOCATION_ERRORS[error.code] || 'locationError'}`));
    } finally {
      setDetecting(false);
    }
  };

  return (
    <>
      <SettingsRow
        anchor="country"
        icon={Globe}
        title={t('settings.holidays.country')}
        description={t('settings.rows.countryHint')}
        status={status}
        wide
        control={(
          <SettingsSelect aria-label={t('settings.holidays.country')} value={country} onChange={(e) => changeCountry(e.target.value)}>
            <option value="">{t('settings.rows.choose')}</option>
            {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </SettingsSelect>
        )}
      >
        <button
          type="button"
          onClick={useLocation}
          disabled={detecting}
          className="inline-flex items-center gap-1.5 text-xs font-medium disabled:opacity-60"
          style={{ color: colors.primaryText }}
        >
          {detecting ? <Loader size={13} className="animate-spin" /> : <LocateFixed size={13} />}
          {detecting ? t('settings.holidays.detectingLocation') : t('settings.holidays.useLocation')}
        </button>
        {locationError && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{locationError}</p>}
      </SettingsRow>

      {regions.length > 0 && (
        <SettingsRow
          icon={Map}
          title={t('settings.holidays.stateProvince')}
          description={t('settings.rows.regionHint')}
          wide
          control={(
            <SettingsSelect aria-label={t('settings.holidays.stateProvince')} value={region} onChange={(e) => setRegion(e.target.value)}>
              <option value="">{t('settings.rows.allRegions')}</option>
              {regions.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}
            </SettingsSelect>
          )}
        />
      )}
    </>
  );
};

export default HolidaySettingsSection;
