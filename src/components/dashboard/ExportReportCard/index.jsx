// src/components/dashboard/ExportReportCard/index.jsx
// Premium report on the dashboard: pick a period, the jobs and a format (PDF
// to send, Excel to work with, image to share) and download. Without Premium
// it shows what the report includes and the way to unlock it. Fills the
// height it's given, with the button at the bottom, so the dashboard row
// stays even whatever is picked.

import { useTranslation } from 'react-i18next';
import { Download, FileText, FileSpreadsheet, Image, Crown } from 'lucide-react';

import { useThemeColors } from '../../../hooks/useThemeColors';
import { usePremium, PREMIUM_COLORS } from '../../../contexts/PremiumContext';
import { useReportExport, REPORT_FORMATS } from '../../../hooks/useReportExport';
import Card from '../../ui/Card';
import Button from '../../ui/Button';

const FORMAT_ICONS = { pdf: FileText, xlsx: FileSpreadsheet, jpg: Image };
const FIELD = 'w-full rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100';
const LABEL = 'block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1';

const Header = ({ locked }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <div className="mb-4">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <Download size={20} style={{ color: colors.primary }} />
        {t('report.card.title')}
        {locked && (
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold"
            style={{ background: `${PREMIUM_COLORS.gold}20`, color: PREMIUM_COLORS.gold }}
          >
            <Crown size={10} />
            Premium
          </span>
        )}
      </h3>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-snug">{t('report.card.text')}</p>
    </div>
  );
};

const LockedReport = ({ className }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { openPremiumModal } = usePremium();
  const includes = t('report.card.includes', { returnObjects: true });
  return (
    <Card variant="transparent" className={`${className} flex flex-col`}>
      <Header locked />
      <ul className="space-y-2 mb-4 flex-grow">
        {(Array.isArray(includes) ? includes : []).map((line) => (
          <li key={line} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
            <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: colors.primary }} />
            {line}
          </li>
        ))}
      </ul>
      <Button variant="premium" className="w-full" onClick={openPremiumModal}>
        {t('report.card.unlock')}
      </Button>
    </Card>
  );
};

const ReportBuilder = ({ className }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const {
    presets, preset, setPreset, custom, setCustom, jobs, workId, setWorkId,
    format, setFormat, period, shiftCount, status, download,
  } = useReportExport();
  const k = (key, opts) => t(`report.card.${key}`, opts);
  const working = status === 'working';
  // The button says why it can't download instead of a line that changes size
  let label = k('export');
  if (!period) label = k('pickDates');
  else if (!shiftCount) label = k('noShifts');

  return (
    <Card variant="transparent" className={`${className} flex flex-col`}>
      <Header />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
        <label className="block">
          <span className={LABEL}>{k('period')}</span>
          <select className={FIELD} value={preset} onChange={(e) => setPreset(e.target.value)} disabled={working}>
            {presets.map((p) => <option key={p} value={p}>{t(`report.periods.${p}`)}</option>)}
          </select>
        </label>
        <label className="block">
          <span className={LABEL}>{k('jobs')}</span>
          <select className={FIELD} value={workId} onChange={(e) => setWorkId(e.target.value)} disabled={working}>
            <option value="all">{k('allJobs')}</option>
            {jobs.map((j) => <option key={j.id} value={j.id}>{j.name}</option>)}
          </select>
        </label>
        {preset === 'custom' && (
          <>
            <label className="block">
              <span className={LABEL}>{k('from')}</span>
              <input type="date" className={FIELD} value={custom.from} onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))} />
            </label>
            <label className="block">
              <span className={LABEL}>{k('to')}</span>
              <input type="date" className={FIELD} value={custom.to} onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))} />
            </label>
          </>
        )}
      </div>

      <span className={LABEL}>{k('format')}</span>
      <div className="grid grid-cols-3 gap-2 mb-4" role="radiogroup" aria-label={k('format')}>
        {REPORT_FORMATS.map((id) => {
          const Icon = FORMAT_ICONS[id];
          const active = format === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setFormat(id)}
              disabled={working}
              className="flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-50"
              style={active
                ? { borderColor: colors.primary, backgroundColor: colors.transparent10, color: colors.primaryText }
                : { borderColor: colors.border }}
            >
              <Icon size={14} />
              {k(`formats.${id}`)}
            </button>
          );
        })}
      </div>

      <Button
        className="w-full mt-auto"
        icon={Download}
        iconPosition="left"
        themeColor={colors.primary}
        onClick={download}
        disabled={!period || !shiftCount || working}
        loading={working}
        loadingText={k('exporting')}
      >
        {label}
      </Button>
      {status === 'error' && <p className="text-xs text-red-600 dark:text-red-400 mt-2" role="alert">{k('error')}</p>}
    </Card>
  );
};

const ExportReportCard = ({ className = '' }) => {
  const { isPremium } = usePremium();
  return isPremium ? <ReportBuilder className={className} /> : <LockedReport className={className} />;
};

export default ExportReportCard;
