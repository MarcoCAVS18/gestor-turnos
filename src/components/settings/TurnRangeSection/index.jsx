// src/components/settings/TurnRangeSection/index.jsx
// When the day, afternoon and night shifts start/end (used to classify
// shifts and their rates). One row with a summary that opens the editor.
// Saves by itself; locked while a Live Mode session runs.

import { Fragment, useState, useEffect } from 'react';
import { Clock, Sun, Sunset, Moon, Radio } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../../contexts/AppContext';
import { useLiveModeContext } from '../../../contexts/LiveModeContext';
import { useAutoSave } from '../../../hooks/useAutoSave';
import SettingsRow from '../SettingsRow';

const DEFAULT_RANGES = { dayStart: 6, dayEnd: 14, afternoonStart: 14, afternoonEnd: 20, nightStart: 20 };
const KEYS = Object.keys(DEFAULT_RANGES);
const hh = (h) => `${String(h).padStart(2, '0')}:00`;

const SHIFTS = [
  { key: 'day', icon: Sun, color: '#F59E0B', start: 'dayStart', end: 'dayEnd', label: 'settings.turnRange.dayShift' },
  { key: 'afternoon', icon: Sunset, color: '#F97316', start: 'afternoonStart', end: 'afternoonEnd', label: 'settings.turnRange.afternoonShift' },
  { key: 'night', icon: Moon, color: '#6366F1', start: 'nightStart', end: null, label: 'settings.turnRange.nightShift' },
];

const HourSelect = ({ label, value, onChange, disabled }) => (
  <select
    aria-label={label}
    value={value}
    disabled={disabled}
    onChange={(e) => onChange(parseInt(e.target.value, 10))}
    className="w-full min-h-[38px] px-2 rounded-xl border border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-700 text-sm tabular-nums text-gray-900 dark:text-white focus:outline-none focus:ring-2 disabled:opacity-50"
  >
    {Array.from({ length: 24 }, (_, i) => <option key={i} value={i}>{hh(i)}</option>)}
  </select>
);

// Which shift each hour of the day falls in (night = the rest, as in getTagForShift)
const hourColor = (h, r) => {
  if (h >= r.dayStart && h < r.dayEnd) return SHIFTS[0].color;
  if (h >= r.afternoonStart && h < r.afternoonEnd) return SHIFTS[1].color;
  if (h >= r.nightStart || h < r.dayStart) return SHIFTS[2].color;
  return null; // gap between ranges
};

// The 24 hours as a bar, colored by shift
const DayBar = ({ ranges }) => (
  <div aria-hidden="true">
    <div className="flex h-3 rounded-full overflow-hidden gap-px bg-gray-100 dark:bg-slate-700">
      {Array.from({ length: 24 }, (_, h) => (
        <span key={h} className="flex-1" style={{ backgroundColor: hourColor(h, ranges) || 'transparent' }} />
      ))}
    </div>
    <div className="flex justify-between mt-1 text-[10px] tabular-nums text-gray-400">
      {[0, 6, 12, 18, 24].map((h) => <span key={h}>{`${h}h`}</span>)}
    </div>
  </div>
);

export const validateShiftRanges = (r) => {
  if (r.dayStart >= r.dayEnd) return 'settings.turnRange.validationDay';
  if (r.afternoonStart >= r.afternoonEnd) return 'settings.turnRange.validationAfternoon';
  if (r.dayEnd > r.afternoonStart) return 'settings.turnRange.validationAfternoonAfterDay';
  if (r.afternoonEnd > r.nightStart) return 'settings.turnRange.validationNightAfterAfternoon';
  return null;
};

const TurnRangeSection = () => {
  const { t } = useTranslation();
  const { shiftRanges, savePreferences } = useApp();
  const { isActive: isLiveModeActive } = useLiveModeContext();
  const stored = shiftRanges || DEFAULT_RANGES;
  const [ranges, setRanges] = useState(stored);

  useEffect(() => {
    if (shiftRanges) setRanges(shiftRanges);
  }, [shiftRanges]);

  const status = useAutoSave(ranges, {
    isDirty: KEYS.some((k) => ranges[k] !== stored[k]),
    validate: (r) => {
      if (isLiveModeActive) return t('settings.turnRange.liveModeWarning');
      const key = validateShiftRanges(r);
      return key ? t(key) : null;
    },
    save: (r) => savePreferences({ shiftRanges: r }),
  });

  const set = (key) => (value) => setRanges((prev) => ({ ...prev, [key]: value }));
  const summary = `${hh(stored.dayStart).slice(0, 2)}–${hh(stored.dayEnd).slice(0, 2)} · ${hh(stored.afternoonStart).slice(0, 2)}–${hh(stored.afternoonEnd).slice(0, 2)} · ${hh(stored.nightStart).slice(0, 2)}+`;

  return (
    <SettingsRow
      icon={Clock}
      title={t('settings.turnRange.title')}
      description={t('settings.rows.shiftRangesHint')}
      value={summary}
      valueOnMobile={false}
      status={status}
      detail={(
        <div className="space-y-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('settings.turnRange.description')}</p>
          {isLiveModeActive && (
            <p className="flex items-center gap-2 text-xs font-medium text-orange-600 dark:text-orange-300">
              <Radio size={14} className="animate-pulse" />
              {t('settings.turnRange.liveModeWarning')}
            </p>
          )}
          <DayBar ranges={ranges} />
          <div className="grid grid-cols-[minmax(0,1fr)_5.5rem_5.5rem] items-center gap-x-2 gap-y-2">
            <span />
            <span className="text-[11px] font-medium text-gray-400 px-1">{t('settings.rows.start')}</span>
            <span className="text-[11px] font-medium text-gray-400 px-1">{t('settings.rows.end')}</span>
            {SHIFTS.map(({ key, icon: Icon, color, start, end, label }) => (
              <Fragment key={key}>
                <span className="flex items-center gap-2 min-w-0 text-sm font-medium text-gray-800 dark:text-gray-100">
                  <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${color}1F` }}>
                    <Icon size={15} style={{ color }} />
                  </span>
                  <span className="truncate">{t(label)}</span>
                </span>
                <HourSelect label={`${t(label)} · ${t('settings.rows.start')}`} value={ranges[start]} onChange={set(start)} disabled={isLiveModeActive} />
                {end ? (
                  <HourSelect label={`${t(label)} · ${t('settings.rows.end')}`} value={ranges[end]} onChange={set(end)} disabled={isLiveModeActive} />
                ) : (
                  <span className="px-2 text-sm tabular-nums text-gray-400">{hh(ranges.dayStart)}</span>
                )}
              </Fragment>
            ))}
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500">{t('settings.turnRange.nightNote')}</p>
        </div>
      )}
    />
  );
};

export default TurnRangeSection;
