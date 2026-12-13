// src/components/forms/fields/ColorSwatches.jsx
// Orary's palette as one scrollable row of swatches, plus a custom colour.

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Plus } from 'lucide-react';
import { PREDEFINED_COLORS } from '../../../constants/colors';

const ColorSwatches = ({ value, onChange, ariaLabel }) => {
  const { t } = useTranslation();
  const isCustom = value && !PREDEFINED_COLORS.some((c) => c.value.toLowerCase() === value.toLowerCase());

  return (
    <div role="radiogroup" aria-label={ariaLabel} className="flex gap-2 overflow-x-auto no-scrollbar py-1 -mx-1 px-1">
      {PREDEFINED_COLORS.map((c) => {
        const selected = c.value.toLowerCase() === value?.toLowerCase();
        return (
          <button
            key={c.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={c.name}
            onClick={() => onChange(c.value)}
            className={`w-9 h-9 min-h-0 rounded-full flex-shrink-0 flex items-center justify-center transition-transform active:scale-90 ${selected ? 'ring-2 ring-offset-2' : ''}`}
            style={{ backgroundColor: c.value, '--tw-ring-color': c.value }}
          >
            {selected && <Check size={16} className="text-white" strokeWidth={3} />}
          </button>
        );
      })}
      {/* Custom colour: the native picker behind a swatch */}
      <label
        className={`relative w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center border-2 border-dashed cursor-pointer ${isCustom ? 'ring-2 ring-offset-2' : 'border-gray-300'}`}
        style={isCustom ? { backgroundColor: value, borderColor: value, '--tw-ring-color': value } : undefined}
        title={t('forms.work.customColor')}
      >
        {isCustom ? <Check size={16} className="text-white" strokeWidth={3} /> : <Plus size={16} className="text-gray-400" />}
        <input
          type="color"
          value={value || '#EC4899'}
          onChange={(e) => onChange(e.target.value)}
          className="field-bare absolute inset-0 opacity-0 cursor-pointer"
          aria-label={t('forms.work.customColor')}
        />
      </label>
    </div>
  );
};

export default ColorSwatches;
