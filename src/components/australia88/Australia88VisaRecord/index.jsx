// src/components/australia88/Australia88VisaRecord/index.jsx
// F-2 card on the visa page: download the specified work record (PDF, in
// English) and see first what it's still missing (ABN, postcode, payslips)
// and which jobs stay out of it.

import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FileText, Download } from 'lucide-react';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import SegmentedControl from '../../ui/SegmentedControl';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useVisaDossier } from '../../../hooks/useVisaDossier';

const Australia88VisaRecord = () => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { dossier, year, setYear, canChooseYear, status, download } = useVisaDossier();
  const k = (key, opts) => t(`australia88.record.${key}`, opts);
  const empty = dossier.weeks.length === 0;

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: colors.transparent10 }}>
          <FileText size={18} style={{ color: colors.primary }} />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">{k('title')}</h2>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">{k('text')}</p>
        </div>
      </div>

      {canChooseYear && (
        <SegmentedControl
          size="sm"
          fit
          ariaLabel={k('yearLabel')}
          value={year}
          onChange={setYear}
          options={[{ value: 1, label: k('year1') }, { value: 2, label: k('year2') }]}
        />
      )}

      {!empty && dossier.warnings.length > 0 && (
        <ul className="space-y-1.5 rounded-xl bg-gray-50 dark:bg-slate-700/50 p-3 text-sm text-gray-700 dark:text-gray-300">
          {dossier.warnings.map((w) => (
            <li key={w.code}>{k(`warnings.${w.code}`, { employers: w.employers?.join(', '), days: w.days })}</li>
          ))}
          {dossier.warnings.some((w) => ['notCounting', 'missingLocation', 'missingAbn'].includes(w.code)) && (
            <li>
              <Link to="/works" className="font-semibold" style={{ color: colors.primaryText }}>{k('editJobs')}</Link>
            </li>
          )}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          size="sm"
          icon={Download}
          iconPosition="left"
          themeColor={colors.primary}
          onClick={download}
          disabled={empty || status.state === 'working'}
          loading={status.state === 'working'}
          loadingText={k('preparing')}
        >
          {k('download')}
        </Button>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {empty ? k('empty') : k('summary', { days: dossier.totalDays, goal: dossier.goal, count: dossier.weeks.length })}
        </span>
      </div>
      {status.state === 'error' && <p className="text-xs text-red-600 dark:text-red-400" role="alert">{k('error')}</p>}
    </Card>
  );
};

export default Australia88VisaRecord;
