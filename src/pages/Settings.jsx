// src/pages/Settings.jsx
// Settings in four foldable groups instead of one long page: account, work
// and pay, location (and the visa in Australia), and the app itself. Each
// group remembers if it was open; links like /settings#goals open theirs.

import { Helmet } from 'react-helmet-async';
import { Settings as SettingsIcon, User, Briefcase, MapPin, Smartphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import PageHeader from '../components/layout/PageHeader';
import SettingsGroup from '../components/settings/SettingsGroup';
import ProfileSection from '../components/settings/ProfileSection';
import ProfilePhotoSection from '../components/settings/ProfilePhotoSection';
import CustomizationSection from '../components/settings/CustomizationSection';
import TurnRangeSection from '../components/settings/TurnRangeSection';
import GoalsSection from '../components/settings/GoalsSection';
import PreferencesSection from '../components/settings/PreferencesSection';
import SessionSection from '../components/settings/SessionSection';
import FooterSection from '../components/settings/FooterSection';
import DeliverySection from '../components/settings/DeliverySection';
import DeliveryPlatformsSection from '../components/settings/DeliveryPlatformsSection';
import SmokoSection from '../components/settings/SmokoSection';
import NotificationsSection from '../components/settings/NotificationsSection';
import HolidaySettingsSection from '../components/settings/HolidaySettingsSection';
import Australia88Section from '../components/settings/Australia88Section';
import IntegrationsBanner from '../components/settings/IntegrationsBanner';
import { useScrollToAnchor } from '../hooks/useScrollToAnchor';
import { useApp } from '../contexts/AppContext';

const Settings = () => {
  const { t } = useTranslation();
  useScrollToAnchor();
  const { deliveryEnabled, holidayCountry } = useApp();
  const isAustraliaMode = holidayCountry === 'AU';

  return (
    <div className="px-4 py-6 space-y-6">
      <Helmet>
        <title>{`${t('nav.settings')} - Orary`}</title>
        <meta name="description" content="Configure your Orary preferences, pay rates, currency, and account settings." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <PageHeader
        title={t('nav.settings')}
        subtitle={t('settings.subtitle')}
        icon={SettingsIcon}
      />

      <div className="space-y-4">
        <SettingsGroup
          id="work"
          icon={Briefcase}
          title={t('settings.groups.work.title')}
          summary={t('settings.groups.work.summary')}
          anchors={['goals', 'smoko-section']}
        >
          <PreferencesSection />
          <GoalsSection />
          <SmokoSection />
          <TurnRangeSection />
          <DeliverySection />
          {deliveryEnabled && <DeliveryPlatformsSection />}
        </SettingsGroup>

        <SettingsGroup
          id="location"
          icon={MapPin}
          title={t(isAustraliaMode ? 'settings.groups.location.titleVisa' : 'settings.groups.location.title')}
          summary={t(isAustraliaMode ? 'settings.groups.location.summaryVisa' : 'settings.groups.location.summary')}
          anchors={['country']}
        >
          <HolidaySettingsSection />
          {isAustraliaMode && <Australia88Section />}
        </SettingsGroup>

        <SettingsGroup
          id="app"
          icon={Smartphone}
          title={t('settings.groups.app.title')}
          summary={t('settings.groups.app.summary')}
        >
          <CustomizationSection />
          <NotificationsSection />
          {/* Below md, Integrations already has a row in the "More" hub */}
          <IntegrationsBanner className="hidden md:block" />
        </SettingsGroup>

        <SettingsGroup
          id="account"
          icon={User}
          title={t('settings.groups.account.title')}
          summary={t('settings.groups.account.summary')}
        >
          <ProfilePhotoSection />
          <ProfileSection />
          <SessionSection />
        </SettingsGroup>
      </div>

      <FooterSection />
    </div>
  );
};

export default Settings;
