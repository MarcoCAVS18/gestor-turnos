// src/components/modals/ConfirmActionModal/ReauthField.jsx
// Proves it's really the user: the password, or for Google accounts a note
// that the confirm button opens Google. The error sits right under it.

import React, { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';
import PasswordInput from '../../auth/PasswordInput';

const ReauthField = ({ isGoogleUser, password, onPasswordChange, disabled, autoFocus = false, ringColor, error }) => {
  const { t } = useTranslation();
  const id = useId();

  return (
    <div className="mt-5">
      {isGoogleUser ? (
        <p
          className="text-sm text-gray-700 dark:text-gray-300"
          dangerouslySetInnerHTML={{ __html: t('modals.googleConfirm') }}
        />
      ) : (
        <>
          <label htmlFor={id} className="mb-2 block text-sm font-medium text-gray-900 dark:text-gray-100">
            {t('modals.enterPassword')}
          </label>
          <PasswordInput
            id={id}
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            placeholder={t('modals.passwordPlaceholder')}
            disabled={disabled}
            autoFocus={autoFocus}
            invalid={Boolean(error)}
            className="bg-white text-gray-900 outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-gray-100"
            style={{ '--tw-ring-color': ringColor }}
          />
        </>
      )}
      {error && (
        <p role="alert" className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
          <AlertTriangle size={18} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
};

export default ReauthField;
