// src/components/modals/ConfirmActionModal/PhotoSwapPreview.jsx
// The photo that goes away and the logo that takes its place.

import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { getDefaultProfilePhoto } from '../../../services/profilePhotoService';
import { useThemeColors } from '../../../hooks/useThemeColors';

const CIRCLE = 'h-20 w-20 sm:h-24 sm:w-24 rounded-full overflow-hidden';
const CAPTION = 'mt-2 text-xs font-medium text-gray-600 dark:text-gray-400';

const PhotoSwapPreview = () => {
  const { t } = useTranslation();
  const { profilePhotoURL } = useAuth();
  const colors = useThemeColors();

  return (
    <div className="my-4 flex items-start justify-center gap-5 text-center sm:gap-8">
      <figure className="flex flex-col items-center">
        <div className={CIRCLE}>
          <img src={profilePhotoURL} alt="" className="h-full w-full object-cover" />
        </div>
        <figcaption className={CAPTION}>{t('modals.currentPhoto')}</figcaption>
      </figure>
      <ArrowRight size={22} className="mt-7 flex-shrink-0 text-gray-500 dark:text-gray-400 sm:mt-9" aria-hidden="true" />
      <figure className="flex flex-col items-center">
        <div className={CIRCLE} style={{ backgroundColor: colors.primary }}>
          <img
            src={getDefaultProfilePhoto()}
            alt=""
            className="h-full w-full object-contain p-3 opacity-90 brightness-0 invert filter sm:p-4"
          />
        </div>
        <figcaption className={CAPTION}>{t('modals.defaultLogo')}</figcaption>
      </figure>
    </div>
  );
};

export default PhotoSwapPreview;
