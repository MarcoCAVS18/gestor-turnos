// src/components/landing/LandingStory.jsx
// Why Orary exists, in Marco's own words. Plain text on purpose: no photo,
// no quote marks gallery, just the story and his name.

import { useTranslation } from 'react-i18next';
import LandingSection from './LandingSection';
import { PINK } from './landingFormat';

const LandingStory = () => {
  const { t } = useTranslation();
  const paragraphs = t('landing.story.body', { returnObjects: true });

  return (
    <LandingSection id="story" tone="white">
      <div className="max-w-2xl">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">{t('landing.story.title')}</h2>
        <div className="mt-6 space-y-4 border-l-2 pl-5 text-slate-700 leading-relaxed" style={{ borderColor: PINK }}>
          {Array.isArray(paragraphs) && paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          <p className="pt-1 text-sm font-semibold text-slate-900">— {t('landing.story.signature')}</p>
        </div>
      </div>
    </LandingSection>
  );
};

export default LandingStory;
