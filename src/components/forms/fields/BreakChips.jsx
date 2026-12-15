// src/components/forms/fields/BreakChips.jsx
// Break length as chips: "No break", 15, 30, 45, 60 min, plus the current
// value when it is another one. Used by the shift form (this shift's break)
// and by Settings (the default break for new shifts). 0 = no break.

import { useTranslation } from 'react-i18next';
import ChipGroup from './ChipGroup';

const BREAK_VALUES = [0, 15, 30, 45, 60];

const BreakChips = ({ value, onChange, ariaLabel, className }) => {
  const { t } = useTranslation();
  const values = BREAK_VALUES.includes(value) ? BREAK_VALUES : [...BREAK_VALUES, value].sort((a, b) => a - b);
  const options = values.map((m) => ({
    value: m,
    label: m === 0 ? t('forms.fields.noBreak') : t('forms.fields.minutes', { n: m }),
  }));

  return <ChipGroup options={options} value={value} onChange={onChange} ariaLabel={ariaLabel} className={className} />;
};

export { BREAK_VALUES };
export default BreakChips;
