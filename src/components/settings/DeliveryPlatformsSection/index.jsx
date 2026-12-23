// src/components/settings/DeliveryPlatformsSection/index.jsx
// Delivery platforms as chips, shown inside the Delivery row: tap one to make
// it the default for new shifts, × to remove it, "+" to add your own.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, X, Check } from 'lucide-react';
import { useApp } from '../../../contexts/AppContext';
import { useThemeColors } from '../../../hooks/useThemeColors';
import logger from '../../../utils/logger';

const COLORS = ['#121212', '#FF6B35', '#00CCBC', '#FF3008', '#FF9900', '#6B7280'];
const chipBase = 'inline-flex items-center gap-2 min-h-[40px] rounded-full border text-sm font-medium transition-all';

const DeliveryPlatformsSection = () => {
  const { t } = useTranslation();
  const { deliveryPlatforms = [], defaultDeliveryPlatform, savePreferences } = useApp();
  const colors = useThemeColors();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [color, setColor] = useState('#6B7280');

  const save = async (updates) => {
    try {
      await savePreferences(updates);
    } catch (error) {
      logger.error('Error saving delivery platforms:', error);
    }
  };

  const toggleDefault = (id) => save({ defaultDeliveryPlatform: id === defaultDeliveryPlatform ? null : id });

  const remove = (id) => save({
    deliveryPlatforms: deliveryPlatforms.filter((p) => p.id !== id),
    ...(defaultDeliveryPlatform === id ? { defaultDeliveryPlatform: null } : {}),
  });

  const add = async () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const platform = { id: `${trimmed.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`, name: trimmed, color };
    await save({ deliveryPlatforms: [...deliveryPlatforms, platform] });
    setName('');
    setColor('#6B7280');
    setAdding(false);
  };

  return (
    <div>
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
        {t('settings.deliveryPlatforms.title')} · {t('settings.rows.platformsHint')}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {deliveryPlatforms.map((platform) => {
          const isDefault = platform.id === defaultDeliveryPlatform;
          return (
            <span
              key={platform.id}
              className={`${chipBase} pl-3 ${platform.id === 'other' ? 'pr-3.5' : 'pr-1'} ${isDefault ? 'shadow-sm' : 'bg-white dark:bg-slate-700 border-gray-200 dark:border-slate-600 text-gray-700 dark:text-gray-200'}`}
              style={isDefault ? { borderColor: colors.primary, backgroundColor: `${colors.primary}14`, color: colors.primaryText } : undefined}
            >
              <button type="button" onClick={() => toggleDefault(platform.id)} aria-pressed={isDefault} className="inline-flex items-center gap-2">
                {isDefault
                  ? <Check size={14} />
                  : <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: platform.color }} />}
                {platform.name}
              </button>
              {platform.id !== 'other' && (
                <button
                  type="button"
                  onClick={() => remove(platform.id)}
                  aria-label={`${t('common.remove')} ${platform.name}`}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <X size={13} />
                </button>
              )}
            </span>
          );
        })}

        {adding ? (
          <span className={`${chipBase} pl-3 pr-1 bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-500`}>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') add(); if (e.key === 'Escape') setAdding(false); }}
              placeholder={t('settings.deliveryPlatforms.platformName')}
              aria-label={t('settings.deliveryPlatforms.platformName')}
              className="w-28 bg-transparent text-sm focus:outline-none dark:text-white"
              autoFocus
            />
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-label={c}
                className={`w-4 h-4 rounded-full flex-shrink-0 ${color === c ? 'ring-2 ring-offset-1' : ''}`}
                style={{ backgroundColor: c, '--tw-ring-color': c }}
              />
            ))}
            <button type="button" onClick={() => setAdding(false)} aria-label={t('common.cancel')} className="w-7 h-7 flex items-center justify-center text-gray-400">
              <X size={14} />
            </button>
            <button
              type="button"
              onClick={add}
              disabled={!name.trim()}
              aria-label={t('common.add')}
              className="w-7 h-7 rounded-full flex items-center justify-center text-white disabled:opacity-40"
              style={{ backgroundColor: colors.primaryStrong }}
            >
              <Check size={14} />
            </button>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className={`${chipBase} px-3.5 border-dashed border-gray-300 dark:border-slate-600 text-gray-500 dark:text-gray-400 hover:border-gray-400`}
          >
            <Plus size={15} />
            {t('common.add')}
          </button>
        )}
      </div>
    </div>
  );
};

export default DeliveryPlatformsSection;
