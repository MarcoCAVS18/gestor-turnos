// src/components/modals/ConfirmActionModal/index.jsx
// Reusable confirmation action modal

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import BaseModal from '../base/BaseModal';
import { ArrowRight, Trash2, RefreshCw, AlertTriangle, Crown, LogOut, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { getDefaultProfilePhoto } from '../../../services/profilePhotoService';
import Flex from '../../ui/Flex';
import { useThemeColors } from '../../../hooks/useThemeColors';
import Button from '../../ui/Button';

// All keys already exist in en/es/fr translation.json under "modals".
const VARIANTS = {
  'delete-photo': {
    titleKey: 'modals.deletePhotoTitle',
    confirmKey: 'modals.confirmDeletion',
    loadingKey: 'modals.deleting',
    icon: Trash2,
    isDanger: false,
  },
  'clear-data': {
    titleKey: 'modals.clearAllData',
    confirmKey: 'modals.clearData',
    loadingKey: 'modals.clearing',
    icon: RefreshCw,
    isDanger: false,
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
  const { profilePhotoURL, currentUser } = useAuth();
  const defaultPhoto = getDefaultProfilePhoto();
  const colors = useThemeColors();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const config = VARIANTS[variant] || VARIANTS['delete-photo'];
  const dangerColor = '#EF4444';

  // Detect if user signed in with Google
  const isGoogleUser = currentUser?.providerData?.some(
    (provider) => provider.providerId === 'google.com'
  );

  // Reset password when modal closes
  useEffect(() => {
    if (!isOpen) {
      setPassword('');
      setShowPassword(false);
    }
  }, [isOpen]);

  const renderDeletePhotoContent = () => (
    <div className="py-2">
      {/* Photo comparison — stacks vertically on mobile, row on sm+ */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 my-4 sm:my-6">
        {/* Current photo */}
        <div className="flex flex-col items-center gap-2">
          <div className="relative">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-gray-300 flex items-center justify-center">
              <img
                src={profilePhotoURL}
                alt={t('modals.currentPhoto')}
                className="w-full h-full object-cover"
              />
            </div>
            {/* Trash badge */}
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-red-500 flex items-center justify-center">
              <Trash2 size={12} className="text-white" />
            </div>
          </div>
          <span className="text-xs text-gray-500 font-medium">{t('modals.currentPhoto')}</span>
        </div>

        {/* Arrow — points down on mobile, right on sm+ */}
        <ArrowRight
          size={22}
          className="text-gray-400 rotate-90 sm:rotate-0 flex-shrink-0"
        />

        {/* Default logo */}
        <div className="flex flex-col items-center gap-2">
          <div
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-transparent flex items-center justify-center"
            style={{ backgroundColor: colors.primary }}
          >
            <img
              src={defaultPhoto}
              alt={t('modals.defaultLogo')}
              className="w-full h-full object-contain p-3 sm:p-4 filter brightness-0 invert opacity-90"
            />
          </div>
          <span className="text-xs text-gray-500 font-medium">{t('modals.defaultLogo')}</span>
        </div>
      </div>

      {/* Warning message */}
      <div className="flex items-start gap-3 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 mb-2">
        <AlertTriangle size={16} className="text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
          {t('modals.deletePhotoWarning')}
        </p>
      </div>
    </div>
  );

  const renderClearDataContent = () => (
    <div className="py-2">
      {/* Warning Icon */}
      <Flex variant="center" className="mb-4">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center"
          style={{ backgroundColor: `${colors.primary}15` }}
        >
          <RefreshCw size={32} style={{ color: colors.primary }} />
        </div>
      </Flex>

      {/* Main Message — translation contains <strong> emphasis */}
      <p
        className="text-center text-sm text-gray-700 mb-4 px-2"
        dangerouslySetInnerHTML={{ __html: t('modals.clearDataDesc') }}
      />

      {/* Session Warning */}
      <div
        className="flex items-center gap-3 p-3 rounded-lg mb-4"
        style={{ backgroundColor: `${colors.primary}10` }}
      >
        <LogOut size={20} style={{ color: colors.primary }} />
        <p className="text-xs sm:text-sm text-gray-600">
          {t('modals.sessionWarning')}
        </p>
      </div>

      {/* Premium Warning */}
      {isPremium && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-amber-50 border border-amber-200">
          <Crown size={20} className="text-amber-600 dark:text-amber-400 flex-shrink-0" />
          <p
            className="text-xs sm:text-sm text-amber-700"
            dangerouslySetInnerHTML={{ __html: t('modals.premiumWarning') }}
          />
        </div>
      )}
    </div>
  );

  const renderDeleteAccountContent = () => (
    <div className="py-2">
      {/* Danger Icon */}
      <Flex variant="center" className="mb-4">
        <div className="w-16 h-16 rounded-full flex items-center justify-center bg-red-100">
          <AlertTriangle size={32} className="text-red-500" />
        </div>
      </Flex>

      {/* Main Warning — translation contains <strong> emphasis */}
      <p
        className="text-center text-sm text-gray-700 mb-4 px-2"
        dangerouslySetInnerHTML={{ __html: t('modals.deleteAccountDesc') }}
      />

      {/* Re-authentication Section */}
      <div className="mb-4">
        {isGoogleUser ? (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 border border-blue-200">
            <Lock size={20} className="text-blue-500 flex-shrink-0" />
            <p
              className="text-xs sm:text-sm text-blue-700"
              dangerouslySetInnerHTML={{ __html: t('modals.googleConfirm') }}
            />
          </div>
        ) : (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <Lock size={16} className="text-gray-500" />
              {t('modals.enterPassword')}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-label={t('modals.enterPassword')}
                placeholder={t('modals.passwordPlaceholder')}
                className="w-full px-4 py-2.5 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={t(showPassword ? 'auth.hidePassword' : 'auth.showPassword')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Re-auth Error */}
      {reAuthError && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-red-50 border border-red-200 mb-4">
          <AlertTriangle size={20} className="text-red-500 flex-shrink-0" />
          <p className="text-xs sm:text-sm text-red-700">{reAuthError}</p>
        </div>
      )}

      {/* Farewell Message */}
      <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200 mb-4">
        <p className="text-xs sm:text-sm text-gray-600 text-center w-full">
          {t('modals.farewell')}
        </p>
      </div>

      {/* Premium Warning */}
      {isPremium && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-amber-50 border border-amber-200">
          <Crown size={20} className="text-amber-600 dark:text-amber-400 flex-shrink-0" />
          <p
            className="text-xs sm:text-sm text-amber-700"
            dangerouslySetInnerHTML={{ __html: t('modals.premiumWarning') }}
          />
        </div>
      )}
    </div>
  );

  const renderAdminReauthContent = () => (
    <div className="py-2">
      <Flex variant="center" className="mb-4">
        <div className="w-16 h-16 rounded-full flex items-center justify-center bg-blue-100">
          <Lock size={32} className="text-blue-500" />
        </div>
      </Flex>

      <p className="text-center text-sm text-gray-700 mb-4 px-2">
        {t('modals.adminReauthDesc')}
      </p>

      <div className="mb-4">
        {isGoogleUser ? (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 border border-blue-200">
            <Lock size={20} className="text-blue-500 flex-shrink-0" />
            <p
              className="text-xs sm:text-sm text-blue-700"
              dangerouslySetInnerHTML={{ __html: t('modals.googleConfirm') }}
            />
          </div>
        ) : (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <Lock size={16} className="text-gray-500" />
              {t('modals.enterPassword')}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-label={t('modals.enterPassword')}
                placeholder={t('modals.passwordPlaceholder')}
                className="w-full px-4 py-2.5 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                disabled={loading}
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={t(showPassword ? 'auth.hidePassword' : 'auth.showPassword')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
        )}
      </div>

      {reAuthError && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-red-50 border border-red-200 mb-2">
          <AlertTriangle size={20} className="text-red-500 flex-shrink-0" />
          <p className="text-xs sm:text-sm text-red-700">{reAuthError}</p>
        </div>
      )}
    </div>
  );

  const renderContent = () => {
    switch (variant) {
      case 'delete-photo':
        return renderDeletePhotoContent();
      case 'clear-data':
        return renderClearDataContent();
      case 'delete-account':
        return renderDeleteAccountContent();
      case 'admin-reauth':
        return renderAdminReauthContent();
      default:
        return renderDeletePhotoContent();
    }
  };

  const buttonColor = config.isDanger ? dangerColor : colors.primary;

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

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={t(config.titleKey)}
      icon={config.icon}
      showActions={false}
      loading={loading}
    >
      <form id={`confirm-${variant}-form`} onSubmit={handleSubmit}>
        {renderContent()}

        {/* Custom Actions Footer */}
        <div
          className="border-t p-3 sm:p-4 mt-4"
          style={{ borderTopColor: colors.transparent20 }}
        >
          <div className="w-full flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3">
            <Button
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
              form={`confirm-${variant}-form`}
              loading={loading}
              loadingText={t(config.loadingKey)}
              disabled={loading || isDeleteButtonDisabled}
              bgColor={buttonColor}
              className="w-full sm:w-auto"
            >
              {t(config.confirmKey)}
            </Button>
          </div>
        </div>
      </form>
    </BaseModal>
  );
};

export default ConfirmActionModal;
