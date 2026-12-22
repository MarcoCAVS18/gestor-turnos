// src/components/settings/SaveStatus/index.jsx
// Small "Saving… / Saved" hint (or the validation error) for auto-saved settings.

import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../../../hooks/useThemeColors';

const SaveStatus = ({ status, className = '' }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  if (!status || status.state === 'idle') return null;

  if (status.state === 'error') {
    return <p className={`text-xs text-red-600 dark:text-red-400 ${className}`} role="alert">{status.error}</p>;
  }
  return (
    <p className={`text-xs inline-flex items-center gap-1 ${className}`} style={{ color: status.state === 'saved' ? colors.primary : '#9CA3AF' }} aria-live="polite">
      {status.state === 'saved' && <Check size={12} />}
      {status.state === 'saving' ? t('common.saving') : t('common.saved')}
    </p>
  );
};

export default SaveStatus;
