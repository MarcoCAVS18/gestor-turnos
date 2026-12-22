// src/components/settings/Australia88Section/index.jsx
// Australia's Working Holiday visa rows, in their own Settings card (see
// visaSettings): visa year, subclass and 2nd-visa rule (opened as details,
// so the card stays compact) and the days done before using Orary.
// Saves by itself.

import { useState, useEffect } from 'react';
import { Plane, CalendarPlus, Plus, Minus, IdCard, Scale } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../../contexts/AppContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useAutoSave } from '../../../hooks/useAutoSave';
import { toLocalDateKey } from '../../../utils/time';
import { getYear1TargetDays, YEAR2_TARGET_DAYS } from '../../../services/australia88Service';
import SettingsRow from '../SettingsRow';
import SegmentedControl from '../../ui/SegmentedControl';
import SecondVisaRuleField from '../../australia88/SecondVisaRuleField';
import VisaSubclassField from '../../australia88/VisaSubclassField';

const Stepper = ({ value, max, onChange, label }) => {
  const colors = useThemeColors();
  const btn = 'w-9 h-9 rounded-xl flex items-center justify-center transition-all active:scale-95 disabled:opacity-40';
  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(0, value - 1))} disabled={value <= 0} aria-label="-1" className={`${btn} border border-gray-200 dark:border-slate-700 text-gray-500`}>
        <Minus size={15} />
      </button>
      <span className="w-10 text-center text-lg font-bold tabular-nums" style={{ color: colors.primaryText }}>{value}</span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="+1" className={`${btn} text-white`} style={{ backgroundColor: colors.primaryStrong }}>
        <Plus size={15} />
      </button>
    </div>
  );
};

const Australia88Section = () => {
  const { t } = useTranslation();
  const { australia88VisaYear, australia88ManualDays, australia88SecondVisaRule, australia88Subclass, savePreferences } = useApp();
  const storedYear = australia88VisaYear ?? 1;
  const storedDays = australia88ManualDays ?? 0;
  const [year, setYear] = useState(storedYear);
  const [days, setDays] = useState(storedDays);
  // Year 1 goal: 120 days, or 88 while lodging under the 28 Feb 2027 transition
  const goal = year === 2 ? YEAR2_TARGET_DAYS : getYear1TargetDays(australia88SecondVisaRule);

  useEffect(() => {
    setYear(storedYear);
    setDays(storedDays);
  }, [storedYear, storedDays]);

  const status = useAutoSave({ year, days }, {
    isDirty: year !== storedYear || days !== storedDays,
    save: (v) => savePreferences({
      australia88VisaYear: v.year,
      australia88ManualDays: v.days,
      // The Year 2 start date splits shifts into Year 1 / Year 2 totals, so it
      // only moves when the year itself changes
      ...(v.year !== storedYear ? { australia88Year2StartDate: v.year === 2 ? toLocalDateKey() : null } : {}),
    }),
  });

  const changeYear = (value) => {
    setYear(value);
    setDays(0);
  };

  return (
    <>
      <SettingsRow
        icon={Plane}
        title={t('settings.rows.visaYear')}
        description={t('settings.rows.visaGoal', { days: goal })}
        status={status}
        wide
        control={(
          <SegmentedControl
            fit
            size="sm"
            ariaLabel={t('settings.rows.visaYear')}
            value={year}
            onChange={changeYear}
            options={[
              { value: 1, label: t('settings.australia88.year1') },
              { value: 2, label: t('settings.australia88.year2') },
            ]}
          />
        )}
      />

      <SettingsRow
        icon={IdCard}
        title={t('australia88.subclass.label')}
        description={t('settings.rows.subclassHint')}
        value={australia88Subclass || t('settings.rows.choose')}
        detail={<VisaSubclassField />}
      />

      {year === 1 && (
        <SettingsRow
          icon={Scale}
          title={t('australia88.rule.label')}
          description={t('settings.rows.ruleHint')}
          value={`${goal} ${t('australia88.daysUnit')}`}
          detail={<SecondVisaRuleField />}
        />
      )}

      <SettingsRow
        icon={CalendarPlus}
        title={t(year === 1 ? 'settings.australia88.manualDaysY1Title' : 'settings.australia88.manualDaysY2Title')}
        description={t(year === 1 ? 'settings.australia88.manualDaysDescY1' : 'settings.australia88.manualDaysDescY2')}
        control={<Stepper value={days} max={goal} onChange={setDays} label={t('settings.australia88.manualDays')} />}
      />
    </>
  );
};

export default Australia88Section;
