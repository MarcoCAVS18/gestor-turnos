// src/components/australia88Page/VisaInOrary.jsx
// What the app does with the days, each with a small preview built from the
// app's own pieces (AppPreview, StatTile, ProgressBar, VisaDots).

import { useTranslation } from 'react-i18next';
import { CalendarDays, MapPin, Flag, CheckCircle } from 'lucide-react';
import PublicSection from '../layout/PublicSection';
import StatTile from '../ui/StatTile';
import ProgressBar from '../ui/ProgressBar';
import VisaDots from '../australia88/VisaDots';
import AppPreview, { APP_PINK } from '../landing/AppPreview';
import { dayMonth } from '../landing/landingFormat';

const WEEK_DAYS = [7, 5.6, 1.4];

const Feature = ({ title, text, preview }) => (
  <article className="flex flex-col">
    {preview}
    <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
    <p className="mt-1 text-sm text-slate-600 leading-relaxed">{text}</p>
  </article>
);

const VisaInOrary = ({ id, lang }) => {
  const { t } = useTranslation();
  const k = (key) => t(`australia88Page.orary.${key}`);
  const eta = new Date(Date.now() + 52 * 86400000);

  return (
    <PublicSection id={id} title={k('title')} subtitle={k('subtitle')}>
      <div className="grid gap-8 md:grid-cols-3 md:gap-5">
        <Feature
          title={k('weeks.title')}
          text={k('weeks.text')}
          preview={(
            <AppPreview icon={CalendarDays} title={t('australia88Page.hero.preview.title')}>
              <ul className="space-y-2">
                {WEEK_DAYS.map((days, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-2 text-sm">
                    <span className="text-gray-600">{t('australia88Page.demo.weekLabel')} {idx + 1}</span>
                    <span className="flex items-center gap-2">
                      <VisaDots days={days} color={APP_PINK} />
                      <span className="w-9 text-right font-semibold tabular-nums text-gray-900">+{days}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </AppPreview>
          )}
        />
        <Feature
          title={k('postcode.title')}
          text={k('postcode.text')}
          preview={(
            <AppPreview icon={MapPin} title="Sunrise Farm">
              <p className="text-sm text-gray-600">{k('postcode.detail')}</p>
              <p className="flex items-center gap-2 rounded-xl bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-800">
                <CheckCircle size={16} className="shrink-0" style={{ color: APP_PINK }} />
                {k('postcode.result')}
              </p>
            </AppPreview>
          )}
        />
        <Feature
          title={k('finish.title')}
          text={k('finish.text')}
          preview={(
            <AppPreview icon={Flag} title={t('australia88Page.hero.preview.title')}>
              <StatTile size="sm" label={k('finish.label')} color={APP_PINK}>{dayMonth(lang, eta)}</StatTile>
              <ProgressBar value={72} color={APP_PINK} />
              <p className="text-xs text-gray-500">{k('finish.week')}</p>
            </AppPreview>
          )}
        />
      </div>
    </PublicSection>
  );
};

export default VisaInOrary;
