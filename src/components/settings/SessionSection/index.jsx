// src/components/settings/SessionSection/index.jsx
// Account rows, in the usual order: Premium, legal pages, log out, and the
// destructive actions last, in red.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LogOut, FileText, Shield, Trash2, Crown, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { usePremium } from '../../../contexts/PremiumContext';
import { isBiometricAvailable } from '../../../services/biometricService';
import SettingsRow from '../SettingsRow';
import PremiumModal from '../../modals/premium/PremiumModal';
import logger from '../../../utils/logger';
import DataExportSection from '../DataExportSection';
import ShiftImportSection from '../ShiftImportSection';

const SessionSection = () => {
  const { t } = useTranslation();
  const { logout, lockApp } = useAuth();
  const navigate = useNavigate();
  const { isPremium } = usePremium();
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);
  const fromSettings = (path) => () => navigate(path, { state: { from: 'Settings' } });

  const handleLogout = async () => {
    try {
      // With biometric credentials on this device, lock instead of signing
      // out, so the Login page can unlock it. A full sign-out needs biometric
      // turned off in Integrations first.
      if (isBiometricAvailable()) {
        lockApp();
        navigate('/login');
        return;
      }
      await logout();
      navigate('/login');
    } catch (error) {
      logger.error('Error logging out:', error);
    }
  };

  return (
    <>
      <SettingsRow
        icon={Crown}
        title={isPremium ? t('settings.session.managePremium') : t('settings.session.upgradePremium')}
        onClick={() => (isPremium ? navigate('/premium') : setIsPremiumModalOpen(true))}
      />
      <DataExportSection />
      <ShiftImportSection />
      <SettingsRow icon={FileText} title={t('settings.session.terms')} onClick={fromSettings('/terms')} />
      <SettingsRow icon={Shield} title={t('settings.session.privacy')} onClick={fromSettings('/privacy')} />
      <SettingsRow icon={LogOut} title={t('settings.session.logout')} onClick={handleLogout} />
      <SettingsRow icon={RefreshCw} danger title={t('settings.session.clearEverything')} onClick={fromSettings('/clear-everything')} />
      <SettingsRow icon={Trash2} danger title={t('settings.session.deleteAccount')} onClick={fromSettings('/delete-account')} />

      <PremiumModal isOpen={isPremiumModalOpen} onClose={() => setIsPremiumModalOpen(false)} />
    </>
  );
};

export default SessionSection;
