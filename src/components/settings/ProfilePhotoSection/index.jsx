// src/components/settings/ProfilePhotoSection/index.jsx
// The user's avatar in the profile card: tap to upload a photo (max 5 MB),
// with a confirm before removing it.

import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Camera } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import ConfirmDeleteProfilePhotoModal from '../../modals/ConfirmDeleteProfilePhotoModal';
import logger from '../../../utils/logger';
import { userErrorMessage } from '../../../utils/userError';

const MAX_SIZE = 5 * 1024 * 1024;
const notify = (name) => window.dispatchEvent(new CustomEvent(name));

/**
 * Avatar + its upload/remove logic. `children({ visible, disabled, onClick })`
 * renders what goes next to it, including a "remove photo" action and
 * `photoError` (why the last upload or removal failed).
 */
const ProfilePhotoSection = ({ size = 64, children }) => {
  const { t } = useTranslation();
  const { profilePhotoURL, updateProfilePhoto, removeProfilePhoto } = useAuth();
  const colors = useThemeColors();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [photoError, setPhotoError] = useState(null);
  const fileInputRef = useRef(null);
  const isDefaultPhoto = !profilePhotoURL || profilePhotoURL.includes('logo.svg');

  const handleFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoError(null);
    if (!file.type.startsWith('image/')) {
      setPhotoError(t('settings.profile.photoInvalidType'));
      return;
    }
    if (file.size > MAX_SIZE) {
      setPhotoError(t('settings.profile.photoTooLarge'));
      return;
    }
    notify('profile-photo-loading-start');
    setBusy(true);
    try {
      await updateProfilePhoto(file);
    } catch (error) {
      logger.error('Error uploading photo:', error);
      setPhotoError(userErrorMessage(error, t, 'settings.profile.photoUploadError'));
    } finally {
      setBusy(false);
      notify('profile-photo-loading-end');
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmDelete = async (e) => {
    e.preventDefault();
    notify('profile-photo-loading-start');
    setBusy(true);
    setPhotoError(null);
    try {
      await removeProfilePhoto();
      setConfirming(false);
    } catch (error) {
      logger.error('Error removing photo:', error);
      setPhotoError(userErrorMessage(error, t, 'settings.profile.photoRemoveError'));
    } finally {
      setBusy(false);
      notify('profile-photo-loading-end');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => !busy && fileInputRef.current?.click()}
        aria-label={isDefaultPhoto ? t('settings.profile.addPhoto') : t('settings.profile.yourPhoto')}
        className="relative flex-shrink-0 group rounded-full"
        style={{ width: size, height: size }}
      >
        <span
          className="block w-full h-full rounded-full overflow-hidden border-2 border-white dark:border-slate-800 shadow-sm"
          style={{ backgroundColor: isDefaultPhoto ? colors.primary : '#f3f4f6' }}
        >
          {profilePhotoURL && (
            <img
              src={profilePhotoURL}
              alt={t('settings.profile.avatar')}
              className={`w-full h-full object-cover ${isDefaultPhoto ? 'p-3 brightness-0 invert opacity-90' : ''} ${busy ? 'opacity-50' : ''}`}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          )}
        </span>
        {busy && (
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="w-6 h-6 border-[3px] border-white border-t-transparent rounded-full animate-spin" />
          </span>
        )}
        <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-white dark:bg-slate-700 shadow border border-gray-100 dark:border-slate-600 flex items-center justify-center text-gray-600 dark:text-gray-200 group-hover:scale-110 transition-transform">
          <Camera size={12} />
        </span>
      </button>

      {children?.({ visible: !isDefaultPhoto, disabled: busy, onClick: () => setConfirming(true), photoError })}

      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
      <ConfirmDeleteProfilePhotoModal
        isOpen={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={handleConfirmDelete}
        loading={busy}
      />
    </>
  );
};

export default ProfilePhotoSection;
