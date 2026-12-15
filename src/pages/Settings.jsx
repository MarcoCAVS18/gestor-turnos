// src/pages/Settings.jsx
// Settings as rows grouped in cards, like the phone's own settings: the
// profile card on top, then groups from most to least used (work and pay,
// location, the visa when the country has one, app) and the account last
// (two columns on desktop), with the destructive actions at the very end.
// Everything saves by itself; groups fold and remember it, and links like
// /settings#goals open theirs.

import { Helmet } from 'react-helmet-async';
import { Settings as SettingsIcon, User, Briefcase, MapPin, Smartphone, Puzzle, Plane } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import PageHeader from '../components/layout/PageHeader';
import SettingsGroup from '../components/settings/SettingsGroup';
import SettingsRow from '../components/settings/SettingsRow';
import ProfileSection from '../components/settings/ProfileSection';
import CustomizationSection from '../components/settings/CustomizationSection';
import TurnRangeSection from '../components/settings/TurnRangeSection';
import GoalsSection from '../components/settings/GoalsSection';
import PreferencesSection from '../components/settings/PreferencesSection';
import SessionSection from '../components/settings/SessionSection';
import FooterSection from '../components/settings/FooterSection';
import DeliverySection from '../components/settings/DeliverySection';
import SmokoSection from '../components/settings/SmokoSection';
import NotificationsSection from '../components/settings/NotificationsSection';
import HolidaySettingsSection from '../components/settings/HolidaySettingsSection';
import CurrencyField from '../components/settings/CurrencyField';
import { getVisaSettings } from '../components/settings/visaSettings';
import { useScrollToAnchor } from '../hooks/useScrollToAnchor';
import { useApp } from '../contexts/AppContext';

const Settings = () => {
  const { t } = useTranslation();
  useScrollToAnchor();
  const { holidayCountry } = useApp();
  const visa = getVisaSettings(holidayCountry);

  const groups = {
    work: (
      <SettingsGroup
        key="work"
        id="work"
        className="order-1"
        icon={Briefcase}
        title={t('settings.groups.work.title')}
        summary={t('settings.groups.work.summary')}
        anchors={['goals', 'smoko-section']}
      >
        <PreferencesSection />
        <TurnRangeSection />
        <SmokoSection />
        <GoalsSection />
        <DeliverySection />
      </SettingsGroup>
    ),
    location: (
      <SettingsGroup
        key="location"
        id="location"
        className="order-2"
        icon={MapPin}
        title={t('settings.groups.location.title')}
        summary={t('settings.groups.location.summary')}
        anchors={['country']}
      >
        <HolidaySettingsSection />
        <CurrencyField />
      </SettingsGroup>
    ),
    visa: visa && (
      <SettingsGroup
        key="visa"
        id="visa"
        className="order-3"
        icon={Plane}
        title={t(visa.titleKey)}
        summary={t(visa.summaryKey)}
        alwaysOpen
      >
        <visa.Rows />
      </SettingsGroup>
    ),
    app: (
      <SettingsGroup
        key="app"
        id="app"
        className="order-4"
        icon={Smartphone}
        title={t('settings.groups.app.title')}
        summary={t('settings.groups.app.summary')}
        anchors={['notifications-section']}
      >
        <CustomizationSection />
        <NotificationsSection />
        <SettingsRow
          icon={Puzzle}
          title={t('settings.integrationsBanner.title')}
          description={t('settings.integrationsBanner.description')}
          to="/integrations"
        />
      </SettingsGroup>
    ),
    account: (
      <SettingsGroup
        key="account"
        id="account"
        className="order-5"
        icon={User}
        title={t('settings.groups.account.title')}
        summary={t('settings.groups.account.summary')}
        columns
      >
        <SessionSection />
      </SettingsGroup>
    ),
  };

  // Desktop columns, balanced by height
  const columns = visa
    ? [['work', 'app'], ['location', 'visa', 'account']]
    : [['work', 'location'], ['app', 'account']];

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

      <ProfileSection />

      {/* Phone: one column, by how often each group is used (`order`; the
          columns are `contents` there). Desktop: two columns balanced by
          height, depending on whether the country has a visa card. With every
          group of a column open, its last group sits at the bottom so both
          columns end on the same line (slack goes between groups, never
          inside a card); once one folds, the column stacks from the top so
          nothing slides down. Row editors open in place (SettingsDetail), so
          open groups keep their height. */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2">
        {columns.map((column, i) => (
          <div key={i} className="contents lg:flex lg:flex-col lg:gap-4 lg:justify-between lg:[&:has(>section>div[aria-hidden=true])]:justify-start">
            {column.map((key) => groups[key])}
          </div>
        ))}
      </div>

      <FooterSection />
    </div>
  );
};

export default Settings;
