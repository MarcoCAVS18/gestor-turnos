// src/components/settings/ShiftImportSection/index.jsx
// Settings → Account → "Import shifts": bring shifts in from a spreadsheet
// (CSV, including Orary's own export). Pick the file, check which column is
// which, decide what to do with unknown job names, see what will be created,
// import. Free on every plan, the other half of "Download my data".

import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Upload, FileUp } from 'lucide-react';
import SettingsRow, { SettingsSelect } from '../SettingsRow';
import Button from '../../ui/Button';
import { useShiftImport } from '../../../hooks/useShiftImport';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { IMPORT_FIELDS, REQUIRED_FIELDS, DATE_FORMATS, MAX_IMPORT_ROWS } from '../../../services/dataImport/parse';

const PREVIEW_ROWS = 5;
const DATE_EXAMPLES = { ymd: '2026-12-31', dmy: '31/12/2026', mdy: '12/31/2026' };
const BOX = 'p-3 rounded-xl bg-gray-50 dark:bg-slate-700/50';
const LABEL = 'text-sm font-medium text-gray-900 dark:text-gray-100';
const HINT = 'text-xs text-gray-500 dark:text-gray-400';

const Line = ({ label, children }) => (
  <label className="flex flex-wrap items-center justify-between gap-2">
    <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
    {children}
  </label>
);

const ShiftImportDetail = () => {
  const { t, i18n } = useTranslation();
  const colors = useThemeColors();
  const input = useRef(null);
  const imp = useShiftImport();
  const { works, file, mapping, preview, status } = imp;
  const k = (key, opts) => t(`settings.shiftImport.${key}`, opts);
  const workName = (id) => works.find((w) => w.id === id)?.name || '';
  const fmtDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(i18n.language, { day: 'numeric', month: 'short', year: 'numeric' });

  if (!works.length) {
    return (
      <div className={BOX}>
        <p className="text-sm text-gray-700 dark:text-gray-300">{k('noJobs')}</p>
        <Link to="/works?new" className="mt-2 inline-block text-sm font-semibold" style={{ color: colors.primaryText }}>{k('createJob')}</Link>
      </div>
    );
  }

  const picker = (
    <input
      ref={input}
      type="file"
      accept=".csv,text/csv"
      className="hidden"
      onChange={(e) => { imp.load(e.target.files?.[0]); e.target.value = ''; }}
    />
  );

  if (!file) {
    return (
      <div className="space-y-3">
        {picker}
        <p className="text-sm text-gray-600 dark:text-gray-300">{k('intro')}</p>
        <div className={BOX}>
          <p className={LABEL}>{k('fileTitle')}</p>
          <p className={`${HINT} mt-0.5 mb-3`}>{k('fileHint')}</p>
          <Button size="sm" icon={FileUp} iconPosition="left" themeColor={colors.primary} onClick={() => input.current?.click()}>
            {k('choose')}
          </Button>
        </div>
        {status.state === 'error' && <p className="text-xs text-red-600 dark:text-red-400" role="alert">{k(`errors.${status.reason}`)}</p>}
        {status.state === 'done' && <p className="text-xs text-green-600 dark:text-green-400" role="status">{k('done', { count: status.count })}</p>}
      </div>
    );
  }

  const columnOptions = file.headers.map((h, i) => ({ value: i, label: h || k('column', { n: i + 1 }) }));
  const reasons = preview ? preview.skipped.reduce((acc, s) => ({ ...acc, [s.reason]: (acc[s.reason] || 0) + 1 }), {}) : {};
  const ready = preview?.shifts.length || 0;

  return (
    <div className="space-y-3">
      {picker}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-gray-700 dark:text-gray-300 min-w-0 truncate">
          <span className="font-medium">{file.name}</span> · {k('rows', { count: file.rows.length })}
        </p>
        <button type="button" onClick={() => input.current?.click()} className="text-sm font-semibold" style={{ color: colors.primaryText }}>
          {k('another')}
        </button>
      </div>
      {file.truncated && <p className={HINT}>{k('truncated', { max: MAX_IMPORT_ROWS })}</p>}

      <div className={`${BOX} space-y-2.5`}>
        <p className={LABEL}>{k('columnsTitle')}</p>
        {IMPORT_FIELDS.map((field) => (
          <Line key={field} label={`${k(`fields.${field}`)}${REQUIRED_FIELDS.includes(field) ? ' *' : ''}`}>
            <SettingsSelect value={mapping[field] ?? ''} onChange={(e) => imp.setColumn(field, e.target.value)}>
              <option value="">{k('none')}</option>
              {columnOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </SettingsSelect>
          </Line>
        ))}
        {mapping.date != null && (
          <Line label={k('dateFormat')}>
            <SettingsSelect value={imp.dateFormat} onChange={(e) => imp.setDateFormat(e.target.value)}>
              {DATE_FORMATS.map((f) => <option key={f} value={f}>{DATE_EXAMPLES[f]}</option>)}
            </SettingsSelect>
          </Line>
        )}
        <p className={HINT}>{k('breakHint')}</p>
      </div>

      {mapping.job == null ? (
        <div className={BOX}>
          <Line label={k('jobForAll')}>
            <SettingsSelect value={imp.defaultWorkId} onChange={(e) => imp.setDefaultWorkId(e.target.value)}>
              <option value="">{k('pickJob')}</option>
              {works.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </SettingsSelect>
          </Line>
        </div>
      ) : imp.unknownJobs.length > 0 && (
        <div className={`${BOX} space-y-2.5`}>
          <p className={LABEL}>{k('unknownJobs')}</p>
          <p className={HINT}>{k('unknownJobsHint')}</p>
          {imp.unknownJobs.map(({ name, count }) => (
            <Line key={name} label={`${name} (${count})`}>
              <SettingsSelect value={imp.jobChoices[name] || ''} onChange={(e) => imp.setJobChoice(name, e.target.value)}>
                <option value="">{k('skip')}</option>
                {works.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </SettingsSelect>
            </Line>
          ))}
        </div>
      )}

      {imp.missingFields.length > 0 ? (
        <p className="text-xs text-amber-600 dark:text-amber-400">{k('missing')}</p>
      ) : preview && (
        <div className={`${BOX} space-y-2`}>
          <p className={LABEL}>{k('ready', { count: ready })}</p>
          {Object.entries(reasons).map(([reason, count]) => (
            <p key={reason} className={HINT}>{k(`skipped.${reason}`, { count })}</p>
          ))}
          {preview.duplicates > 0 && <p className={HINT}>{k('duplicates', { count: preview.duplicates })}</p>}
          {ready > 0 && (
            <ul className="mt-1 divide-y divide-gray-200 dark:divide-slate-600 text-sm">
              {preview.shifts.slice(0, PREVIEW_ROWS).map((s, i) => (
                <li key={i} className="flex justify-between gap-3 py-1.5 text-gray-700 dark:text-gray-300">
                  <span className="tabular-nums">{fmtDate(s.startDate)} · {s.startTime}–{s.endTime}</span>
                  <span className="truncate text-gray-500 dark:text-gray-400">{workName(s.workId)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          size="sm"
          icon={Upload}
          iconPosition="left"
          themeColor={colors.primary}
          onClick={imp.run}
          disabled={!ready || status.state === 'importing'}
          loading={status.state === 'importing'}
          loadingText={k('importing')}
        >
          {k('import', { count: ready })}
        </Button>
        <button type="button" onClick={imp.reset} className="text-sm text-gray-500 dark:text-gray-400 hover:underline">{k('cancel')}</button>
      </div>
      {status.state === 'error' && <p className="text-xs text-red-600 dark:text-red-400" role="alert">{k(`errors.${status.reason}`)}</p>}
    </div>
  );
};

const ShiftImportSection = () => {
  const { t } = useTranslation();
  return (
    <SettingsRow
      icon={Upload}
      anchor="shift-import"
      title={t('settings.shiftImport.title')}
      description={t('settings.shiftImport.description')}
      detail={<ShiftImportDetail />}
    />
  );
};

export default ShiftImportSection;
