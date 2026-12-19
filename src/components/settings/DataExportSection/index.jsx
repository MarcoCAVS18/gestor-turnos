// src/components/settings/DataExportSection/index.jsx
// Settings → Account → "Download my data": the full JSON (everything) or the
// shifts as CSV for a spreadsheet. Free on every plan (GDPR portability).

import { useTranslation } from 'react-i18next';
import { Download, FileJson, FileSpreadsheet } from 'lucide-react';
import SettingsRow from '../SettingsRow';
import Button from '../../ui/Button';
import { useDataExport } from '../../../hooks/useDataExport';
import { useThemeColors } from '../../../hooks/useThemeColors';

const OPTIONS = [
  { format: 'json', icon: FileJson },
  { format: 'csv', icon: FileSpreadsheet },
];

const DataExportDetail = () => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { status, run } = useDataExport();
  const busy = status.state === 'working';

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600 dark:text-gray-300">{t('settings.dataExport.intro')}</p>
      {OPTIONS.map(({ format, icon }) => (
        <div key={format} className="p-3 rounded-xl bg-gray-50 dark:bg-slate-700/50">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{t(`settings.dataExport.${format}.title`)}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 mb-3">{t(`settings.dataExport.${format}.description`)}</p>
          <Button
            size="sm"
            icon={icon}
            iconPosition="left"
            themeColor={colors.primary}
            onClick={() => run(format)}
            disabled={busy}
            loading={busy && status.format === format}
            loadingText={t('settings.dataExport.preparing')}
          >
            {t(`settings.dataExport.${format}.button`)}
          </Button>
          {status.format === format && status.state === 'done' && (
            <p className="mt-2 text-xs text-green-600 dark:text-green-400" role="status">{t('settings.dataExport.done')}</p>
          )}
          {status.format === format && status.state === 'error' && (
            <p className="mt-2 text-xs text-red-600 dark:text-red-400" role="alert">{t('settings.dataExport.error')}</p>
          )}
        </div>
      ))}
      <p className="text-xs text-gray-500 dark:text-gray-400">{t('settings.dataExport.note')}</p>
    </div>
  );
};

const DataExportSection = () => {
  const { t } = useTranslation();
  return (
    <SettingsRow
      icon={Download}
      anchor="data-export"
      title={t('settings.dataExport.title')}
      description={t('settings.dataExport.description')}
      detail={<DataExportDetail />}
    />
  );
};

export default DataExportSection;
