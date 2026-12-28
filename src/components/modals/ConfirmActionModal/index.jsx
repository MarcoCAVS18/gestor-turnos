// src/components/modals/ConfirmActionModal/index.jsx
// Reusable confirmation action modal

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import BaseModal from '../base/BaseModal';
import { Trash2, RefreshCw, Lock } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import Button from '../../ui/Button';
import ConsequenceList from './ConsequenceList';
import PhotoSwapPreview from './PhotoSwapPreview';
import ReauthField from './ReauthField';

// White text on it reads at 4.8:1
const DANGER_COLOR = '#DC2626';

// All keys already exist in en/es/fr translation.json under "modals".
const VARIANTS = {
  'delete-photo': {
    titleKey: 'modals.deletePhotoTitle',
    confirmKey: 'modals.confirmDeletion',
    loadingKey: 'modals.deleting',
    icon: Trash2,
    isDanger: true,
  },
  'clear-data': {
    titleKey: 'modals.clearAllData',
    confirmKey: 'modals.clearData',
    loadingKey: 'modals.clearing',
    icon: RefreshCw,
    isDanger: true,
  },
  'delete-account': {
    titleKey: 'modals.deleteAccount',
    confirmKey: 'modals.deleteAccountConfirm',
    loadingKey: 'modals.deletingAccount',
    icon: Trash2,
    isDanger: true,
  },
  'admin-reauth': {
    titleKey: 'modals.adminReauthTitle',
    confirmKey: 'modals.adminReauthConfirm',
    loadingKey: 'modals.adminReauthLoading',
    icon: Lock,
    isDanger: false,
  },
};

// Variants that require the user to re-prove their identity (password or
// Google popup) before onConfirm runs.
const REAUTH_VARIANTS = ['delete-account', 'admin-reauth'];

const ConfirmActionModal = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  variant = 'delete-photo',
  isPremium = false,
  reAuthError = null,
}) => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const colors = useThemeColors();
  const [password, setPassword] = useState('');

  const config = VARIANTS[variant] || VARIANTS['delete-photo'];

  // Detect if user signed in with Google
  const isGoogleUser = currentUser?.providerData?.some(
    (provider) => provider.providerId === 'google.com'
  );

  // Reset password when modal closes
  useEffect(() => {
    if (!isOpen) {
      setPassword('');
    }
  }, [isOpen]);

  const buttonColor = config.isDanger ? DANGER_COLOR : colors.primaryStrong;

  const reauthField = (
    <ReauthField
      isGoogleUser={isGoogleUser}
      password={password}
      onPasswordChange={setPassword}
      disabled={loading}
      autoFocus={variant === 'admin-reauth'}
      ringColor={buttonColor}
      error={reAuthError}
    />
  );

  const renderContent = () => {
    switch (variant) {
      case 'clear-data':
        return (
          <ConsequenceList
            lead={t('modals.clearDataDesc')}
            items={[isPremium && t('modals.premiumWarning'), t('modals.sessionWarning')].filter(Boolean)}
          />
        );
      case 'delete-account':
        return (
          <>
            <ConsequenceList
              lead={t('modals.deleteAccountDesc')}
              items={isPremium ? [t('modals.premiumWarning')] : []}
            />
            {reauthField}
            <p className="mt-5 text-sm text-gray-600 dark:text-gray-400">{t('modals.farewell')}</p>
          </>
        );
      case 'admin-reauth':
        return (
          <>
            <p className="text-base text-gray-900 dark:text-gray-100">{t('modals.adminReauthDesc')}</p>
            {reauthField}
          </>
        );
      default:
        return (
          <>
            <PhotoSwapPreview />
            <ConsequenceList lead={t('modals.deletePhotoWarning')} />
          </>
        );
    }
  };

  // Handle form submit with re-auth data for delete-account
  const handleSubmit = (e) => {
    e.preventDefault();
    if (REAUTH_VARIANTS.includes(variant)) {
      onConfirm(e, { password, isGoogleUser });
    } else {
      onConfirm(e);
    }
  };

  // For re-auth variants, disable button if email/password user hasn't entered password
  const isDeleteButtonDisabled = REAUTH_VARIANTS.includes(variant) && !isGoogleUser && !password.trim();

  const formId = `confirm-${variant}-form`;

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={t(config.titleKey)}
      icon={config.icon}
      loading={loading}
      // Outside the form: a button without a type inside it would submit it,
      // and Cancel must never be able to confirm
      footer={(
        <div className="flex w-full flex-col-reverse justify-end gap-2 sm:flex-row sm:gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={loading}
            themeColor={colors.primary}
            className="w-full sm:w-auto"
          >
            {t('common.cancel')}
          </Button>
          <Button
            type="submit"
            form={formId}
            loading={loading}
            loadingText={t(config.loadingKey)}
            disabled={loading || isDeleteButtonDisabled}
            bgColor={buttonColor}
            className="w-full sm:w-auto"
          >
            {t(config.confirmKey)}
          </Button>
        </div>
      )}
    >
      <form id={formId} onSubmit={handleSubmit}>
        {renderContent()}
      </form>
    </BaseModal>
  );
};

export default ConfirmActionModal;
