// src/components/settings/ProfileSection/index.jsx
// Profile card at the top of Settings: photo, name (edit in place, saves on
// Enter or when leaving the field) and the account email, with a resend
// notice while it is unverified.

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pencil } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import Card from '../../ui/Card';
import ProfilePhotoSection from '../ProfilePhotoSection';
import EmailVerificationNotice from '../EmailVerificationNotice';
import logger from '../../../utils/logger';
import { userErrorMessage } from '../../../utils/userError';

const ProfileSection = () => {
  const { t } = useTranslation();
  const { currentUser, updateUserName } = useAuth();
  const colors = useThemeColors();
  const stored = currentUser?.displayName || '';
  const [name, setName] = useState(stored);
  const [editing, setEditing] = useState(false);
  const [nameError, setNameError] = useState(null);

  useEffect(() => setName(stored), [stored]);

  const commit = async () => {
    setEditing(false);
    setNameError(null);
    const trimmed = name.trim();
    if (!trimmed || trimmed === stored) {
      setName(stored);
      return;
    }
    try {
      await updateUserName(trimmed);
    } catch (error) {
      logger.error('Error updating name:', error);
      setName(stored);
      setNameError(userErrorMessage(error, t));
    }
  };

  return (
    <Card variant="transparent" padding="none">
      <div className="flex items-center gap-4 py-2">
        <ProfilePhotoSection size={64}>
          {(removePhoto) => (
            <div className="flex-1 min-w-0">
              {editing ? (
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={commit}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur();
                    if (e.key === 'Escape') { setName(stored); setEditing(false); }
                  }}
                  aria-label={t('settings.profile.name')}
                  className="w-full px-2 py-1 -ml-2 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-lg font-semibold text-gray-900 dark:text-white focus:outline-none focus:ring-2"
                  autoFocus
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="group inline-flex items-center gap-2 max-w-full text-left"
                  aria-label={`${t('common.edit')} ${t('settings.profile.name')}`}
                >
                  <span className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                    {name || t('settings.profile.name')}
                  </span>
                  <Pencil size={14} className="flex-shrink-0 opacity-60 group-hover:opacity-100" style={{ color: colors.primary }} />
                </button>
              )}
              {(nameError || removePhoto.photoError) && (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">{nameError || removePhoto.photoError}</p>
              )}
              <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{currentUser?.email}</p>
              <EmailVerificationNotice />
              {removePhoto.visible && (
                <button
                  type="button"
                  onClick={removePhoto.onClick}
                  disabled={removePhoto.disabled}
                  className="mt-1 text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 disabled:opacity-50"
                >
                  {t('settings.profile.removePhoto')}
                </button>
              )}
            </div>
          )}
        </ProfilePhotoSection>
      </div>
    </Card>
  );
};

export default ProfileSection;
