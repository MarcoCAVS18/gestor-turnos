// src/components/modals/base/WorkTypeSelector/index.jsx
// First step of "New work" when delivery is enabled: pick hourly or delivery

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Briefcase, Truck, ChevronRight } from 'lucide-react';
import { useThemeColors } from '../../../../hooks/useThemeColors';

const OPTIONS = [
  { type: 'traditional', icon: Briefcase, title: 'works.hourlyWork', desc: 'works.hourlyWorkDesc', tint: null },
  { type: 'delivery', icon: Truck, title: 'works.deliveryWork', desc: 'works.deliveryWorkDesc', tint: '#16a34a' },
];

const WorkTypeSelector = ({ onSelectType }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600 dark:text-gray-400">{t('works.selectTypeTitle')}</p>
      {OPTIONS.map(({ type, icon: Icon, title, desc, tint }) => {
        const color = tint || colors.primary;
        return (
          <button
            key={type}
            type="button"
            data-bare
            onClick={() => onSelectType(type)}
            className="w-full flex items-center gap-3 p-4 rounded-2xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-left transition-colors hover:border-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700/60 focus-visible:outline-none focus-visible:ring-2"
            style={{ '--tw-ring-color': color }}
          >
            <span className="flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}1A`, color }}>
              <Icon size={22} />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block font-semibold text-gray-900 dark:text-gray-100">{t(title)}</span>
              <span className="block text-sm text-gray-500 dark:text-gray-400">{t(desc)}</span>
            </span>
            <ChevronRight size={18} className="flex-shrink-0 text-gray-400" />
          </button>
        );
      })}
    </div>
  );
};

export default WorkTypeSelector;
