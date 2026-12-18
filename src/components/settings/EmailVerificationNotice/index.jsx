// src/components/settings/EmailVerificationNotice/index.jsx
// Small notice under the account email when it isn't verified yet. Clicking
// it sends a fresh verification email; the label then reports what happened.

import { useTranslation } from 'react-i18next';
import { AlertCircle, MailCheck } from 'lucide-react';
import { useEmailVerification } from '../../../hooks/useEmailVerification';

const EmailVerificationNotice = () => {
  const { t } = useTranslation();
  const { needsVerification, status, resend } = useEmailVerification();

  if (!needsVerification) return null;

  if (status === 'sent') {
    return (
      <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-green-600 dark:text-green-400" role="status">
        <MailCheck size={13} className="flex-shrink-0" />
        {t('settings.profile.verify.sent')}
      </p>
    );
  }

  const message = {
    sending: t('settings.profile.verify.sending'),
    limited: t('settings.profile.verify.limited'),
    error: t('settings.profile.verify.error'),
  }[status] || t('settings.profile.verify.cta');

  return (
    <button
      type="button"
      onClick={resend}
      disabled={status === 'sending'}
      className="mt-0.5 inline-flex items-start gap-1 text-left text-xs font-medium text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 disabled:opacity-60"
    >
      <AlertCircle size={13} className="flex-shrink-0 mt-px" />
      <span>
        <span className="font-semibold">{t('settings.profile.verify.notVerified')}</span>
        {' · '}
        <span className="underline underline-offset-2">{message}</span>
      </span>
    </button>
  );
};

export default EmailVerificationNotice;
