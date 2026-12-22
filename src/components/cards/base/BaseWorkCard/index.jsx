// src/components/cards/BaseWorkCard/index.jsx

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Edit, Edit2, Trash2, Share2, MoreVertical, Briefcase, Bike, Archive, ArchiveRestore } from 'lucide-react';
import { motion } from 'framer-motion';
import Card from '../../../ui/Card';
import WorkAvatar from '../../../work/WorkAvatar';
import ActionsMenu from '../../../ui/ActionsMenu';
import Badge from '../../../ui/Badge';
import { DELIVERY_VEHICLES, DELIVERY_PLATFORMS_AUSTRALIA } from '../../../../constants/delivery';
import { useConfigContext } from '../../../../contexts/ConfigContext';

// Every card on the Works page has this height, whatever it shows: it fits
// the fullest body (base rate plus the four penalty rates), so hourly and
// delivery jobs line up. Placeholders use it too.
export const WORK_CARD_HEIGHT = 'h-[140px]';
// The same small lift on hover for every card on the page
export const WORK_CARD_HOVER = { scale: 1.02 };

const BaseWorkCard = ({
  work,
  type = 'traditional', // 'traditional' | 'delivery'
  onEdit,
  onDelete,
  onShare,
  onArchive,
  showActions = true,
  variant = 'default',
  isSharing = false,
  children // For custom content
}) => {
  const { t } = useTranslation();
  const { holidayCountry } = useConfigContext();
  const isAustraliaMode = holidayCountry === 'AU';

  // Defensive validation
  if (!work) {
    return (
      <Card variant="outlined" className="opacity-50">
        <div className="text-center text-gray-500">
          <p className="text-sm">{t('works.workNotFound')}</p>
        </div>
      </Card>
    );
  }

  // Configuration based on type
  const config = {
    traditional: {
      badge: { variant: 'primary', label: t('works.traditionalBadge'), icon: Briefcase },
      editIcon: Edit,
      defaultColor: '#EC4899'
    },
    delivery: {
      badge: { variant: 'success', label: t('works.deliveryBadge'), icon: Bike },
      editIcon: Edit2,
      defaultColor: '#10b981'
    }
  };

  const currentConfig = config[type];

  // --- Avatar & Naming Logic ---
  const workName = work.name || 'Unnamed work';
  let workColor = work.color || work.avatarColor || currentConfig.defaultColor;
  let iconName = null;
  
  if (type === 'delivery') {
    // The color is based on the platform
    if (work.platform) {
      const platformName = work.platform.toLowerCase();
      const platformData = DELIVERY_PLATFORMS_AUSTRALIA.find(p => p.name.toLowerCase() === platformName);
      if (platformData) {
        workColor = platformData.color;
      }
    }
    
    // The icon is based on the vehicle
    if (work.vehicle) {
      const vehicleName = work.vehicle.toLowerCase();
      const vehicleData = DELIVERY_VEHICLES.find(v => v.id === vehicleName || v.name.toLowerCase() === vehicleName);
      if (vehicleData) {
        iconName = vehicleData.id;
      } else {
        iconName = 'default'; // fallback to truck
      }
    } else {
      iconName = 'default'; // fallback to truck
    }
  }

  // Configure menu actions
  const actions = [
    {
      icon: currentConfig.editIcon,
      label: t('common.edit'),
      onClick: () => onEdit?.(work)
    },
    ...(onShare ? [{
      icon: Share2,
      label: t('common.share'),
      onClick: () => onShare?.(work),
      disabled: isSharing
    }] : []),
    ...(onArchive ? [{
      icon: work?.active === false ? ArchiveRestore : Archive,
      label: work?.active === false ? t('works.restore') : t('works.archive'),
      onClick: () => onArchive(work),
    }] : []),
    {
      icon: Trash2,
      label: t('common.delete'),
      onClick: () => onDelete?.(work),
      variant: 'danger'
    }
  ];

  const BadgeIcon = currentConfig.badge.icon;

  // Extra line next to the badges: description, or the platform when it says something the name doesn't
  const subtitle = type === 'delivery'
    ? (work.platform && work.platform !== workName ? work.platform : null)
    : work.description || null;

  // Compact card (UX-4): identity and actions in one row, rates below.
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      whileHover={WORK_CARD_HOVER}
      className={WORK_CARD_HEIGHT}
    >
      <Card
        padding="none"
        className={`h-full flex flex-col overflow-hidden transition-shadow duration-300 hover:shadow-lg ${
          isSharing ? 'opacity-70' : ''
        }`}
      >
        {/* Header: tinted with the job colour */}
        <div
          className="flex items-center gap-3 px-4 py-3"
          style={{ background: `linear-gradient(135deg, ${workColor}18 0%, ${workColor}05 100%)` }}
        >
          <WorkAvatar name={workName} color={workColor} iconName={iconName} size="md" />

          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-base text-gray-800 dark:text-gray-100 truncate">{workName}</h3>
            <div className="mt-0.5 flex items-center gap-1.5 overflow-hidden">
              <Badge variant={currentConfig.badge.variant} size="xs" rounded className="flex items-center gap-1 shrink-0">
                <BadgeIcon size={10} />
                {currentConfig.badge.label}
              </Badge>
              {type === 'traditional' && work.australia88Eligible && isAustraliaMode && (
                <Badge variant="info" size="xs" rounded className="flex items-center gap-1 shrink-0">
                  🇦🇺 {t('works.days88Badge')}
                </Badge>
              )}
              {subtitle && (
                <span className="min-w-0 truncate text-xs text-gray-500 dark:text-gray-400" title={subtitle}>{subtitle}</span>
              )}
            </div>
          </div>

          {showActions && (
            <ActionsMenu
              actions={actions}
              trigger={
                <button type="button" aria-label={t('common.actions')} className="p-2 rounded-full hover:bg-white/60 dark:hover:bg-white/10 transition-colors">
                  <MoreVertical size={18} className="text-gray-600 dark:text-gray-300" />
                </button>
              }
            />
          )}
        </div>

        <div className="px-4 py-3 flex-grow min-h-0 flex flex-col justify-center gap-2">
          {children}
        </div>
      </Card>
    </motion.div>
  );
};

export default BaseWorkCard;
