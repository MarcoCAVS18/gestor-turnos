// src/components/australia88/UncountedDaysLine/index.jsx
// Visa page: one line when some days are left out of the count. The reasons,
// and where to fix them, are in the notices panel it opens.

import { useTranslation } from 'react-i18next';
import { useNotices } from '../../../contexts/NoticesContext';

const UncountedDaysLine = () => {
  const { t } = useTranslation();
  const { notices, open } = useNotices();
  if (!notices.some((n) => n.blocksVisaDays)) return null;

  return (
    <p className="text-sm text-amber-700 dark:text-amber-400">
      {t('australia88.uncounted.text')}{' '}
      <button type="button" onClick={open} className="font-semibold underline">{t('australia88.uncounted.why')}</button>
    </p>
  );
};

export default UncountedDaysLine;
