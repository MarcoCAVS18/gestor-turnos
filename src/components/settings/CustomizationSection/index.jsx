// src/components/settings/CustomizationSection/index.jsx
// Language and appearance rows (light/dark, dark is Premium; accent color).
// Each choice saves on tap.

import { useTranslation } from 'react-i18next';
import { Palette, Languages, Crown, Check } from 'lucide-react';
import { useApp } from '../../../contexts/AppContext';
import { usePremium, PREMIUM_COLORS } from '../../../contexts/PremiumContext';
import SettingsRow from '../SettingsRow';
import SegmentedControl from '../../ui/SegmentedControl';

const COLORS = [
  { name: 'Pink', value: '#EC4899' },
  { name: 'Indigo', value: '#6366F1' },
  { name: 'Red', value: '#EF4444' },
  { name: 'Green', value: '#10B981' },
  { name: 'Purple', value: '#8B5CF6' },
  { name: 'Blue', value: '#3B82F6' }
];

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
];

const CustomizationSection = () => {
  const { t } = useTranslation();
  const { primaryColor, language, themeMode, savePreferences } = useApp();
  const { isPremium, openPremiumModal } = usePremium();

  const changeTheme = (mode) => {
    if (mode === 'dark' && !isPremium) {
      openPremiumModal();
      return;
    }
    savePreferences({ themeMode: mode });
  };

  const themeOptions = [
    { value: 'light', label: t('settings.customization.lightTheme') },
    {
      value: 'dark',
      label: (
        <span className="inline-flex items-center gap-1">
          {t('settings.customization.darkTheme')}
          {!isPremium && <Crown size={12} style={{ color: PREMIUM_COLORS.gold }} />}
        </span>
      ),
    },
  ];

  return (
    <>
      <SettingsRow
        icon={Languages}
        title={t('settings.customization.language')}
        wide
        control={(
          <SegmentedControl
            fit
            size="sm"
            ariaLabel={t('settings.customization.language')}
            options={LANGUAGES}
            value={language}
            onChange={(lang) => savePreferences({ language: lang })}
          />
        )}
      />

      <SettingsRow
        icon={Palette}
        title={t('settings.rows.appearance')}
        description={t('settings.rows.appearanceHint')}
        wide
        control={(
          <SegmentedControl
            fit
            size="sm"
            ariaLabel={t('settings.rows.appearance')}
            options={themeOptions}
            value={themeMode}
            onChange={changeTheme}
          />
        )}
      >
        <div className="flex gap-2.5" role="radiogroup" aria-label={t('settings.rows.accentColor')}>
          {COLORS.map((color) => {
            const selected = primaryColor === color.value;
            return (
              <button
                key={color.value}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={color.name}
                onClick={() => savePreferences({ primaryColor: color.value })}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110 ${selected ? 'ring-2 ring-offset-2 dark:ring-offset-slate-800' : ''}`}
                style={{ backgroundColor: color.value, '--tw-ring-color': color.value }}
              >
                {selected && <Check size={14} className="text-white" />}
              </button>
            );
          })}
        </div>
      </SettingsRow>
    </>
  );
};

export default CustomizationSection;
