// src/components/share/ShareVisaProgressModal/index.jsx
// Pick one of the visa story designs and share it (or download it).
// Previews are the real SVG stories scaled down, so what you see is what
// gets exported (renderStoryToPng draws the same element at 1080×1920).
// Lazy-loaded by its trigger: react-dom/server and the templates stay out of
// the main bundle.

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Share2, Download } from 'lucide-react';
import Modal from '../../ui/Modal';
import Button from '../../ui/Button';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { useFormatDecimal } from '../../../hooks/useFormatDecimal';
import { useVisaShareStats } from '../../../hooks/useVisaShareStats';
import { useImageDataUri } from '../../../hooks/useImageDataUri';
import { useAuth } from '../../../contexts/AuthContext';
import { getDefaultProfilePhoto } from '../../../services/profilePhotoService';
import { VISA_STORIES } from '../visaStories';
import { renderStoryToPng } from '../../../services/share/storyImage';
import { shareImage, downloadImage } from '../../../services/share/shareImage';
import { isNativePlatform } from '../../../services/native/nativeSave';
import logger from '../../../utils/logger';

const PREVIEW_W = 216; // 1080 / 5
const PREVIEW_H = 384; // 1920 / 5

const Preview = ({ story, props, selected, onSelect, label, color }) => (
  <button
    type="button"
    onClick={onSelect}
    aria-pressed={selected}
    aria-label={label}
    className="shrink-0 snap-center rounded-2xl overflow-hidden transition-transform"
    style={{
      width: PREVIEW_W,
      height: PREVIEW_H,
      outline: selected ? `3px solid ${color}` : '3px solid transparent',
      outlineOffset: 3,
      transform: selected ? 'scale(1)' : 'scale(0.94)',
    }}
  >
    <div style={{ width: 1080, height: 1920, transform: `scale(${PREVIEW_W / 1080})`, transformOrigin: 'top left' }}>
      <story.Component {...props} />
    </div>
  </button>
);

const ShareVisaProgressModal = ({ isOpen, onClose }) => {
  const { t, i18n } = useTranslation();
  const colors = useThemeColors();
  const fmt = useFormatDecimal();
  const stats = useVisaShareStats();
  // The user's own photo goes in the stories (embedded); the default one is just the logo
  const { profilePhotoURL } = useAuth();
  const photo = useImageDataUri(profilePhotoURL && profilePhotoURL !== getDefaultProfilePhoto() ? profilePhotoURL : null);
  const [selectedId, setSelectedId] = useState(VISA_STORIES[0].id);
  const [busy, setBusy] = useState(null); // 'share' | 'download' | null
  const [error, setError] = useState(null);

  if (!stats) return null;

  const storyProps = { stats, t, locale: i18n.language, primary: colors.primary, photo };
  const selected = VISA_STORIES.find((s) => s.id === selectedId) || VISA_STORIES[0];
  const filename = `orary-visa-${stats.goal}-${selected.id}.png`;

  const run = async (mode) => {
    setBusy(mode);
    setError(null);
    try {
      const blob = await renderStoryToPng(<selected.Component {...storyProps} />);
      if (mode === 'download') downloadImage(blob, filename);
      else await shareImage(blob, filename, { title: 'Orary', text: t('australia88.share.message', { days: fmt(stats.days), goal: stats.goal }) });
    } catch (err) {
      logger.error('share visa story failed', err);
      setError(t('australia88.share.error'));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('australia88.share.title')} size="lg">
      <div className="space-y-5">
        <p className="text-sm text-gray-500 dark:text-slate-400">{t('australia88.share.subtitle')}</p>

        <div className="-mx-4 px-4 md:-mx-6 md:px-6 flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory py-2" role="group" aria-label={t('australia88.share.designs')}>
          {VISA_STORIES.map((story) => (
            <Preview
              key={story.id}
              story={story}
              props={storyProps}
              selected={story.id === selected.id}
              onSelect={() => setSelectedId(story.id)}
              label={t(`australia88.share.design.${story.id}`)}
              color={colors.primary}
            />
          ))}
        </div>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <div className="flex flex-col sm:flex-row gap-3">
          <Button onClick={() => run('share')} loading={busy === 'share'} disabled={!!busy} icon={Share2} themeColor={colors.primary} className="flex-1">
            {t('australia88.share.share')}
          </Button>
          {!isNativePlatform() && (
            <Button onClick={() => run('download')} loading={busy === 'download'} disabled={!!busy} icon={Download} variant="secondary" className="flex-1">
              {t('australia88.share.download')}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default ShareVisaProgressModal;
