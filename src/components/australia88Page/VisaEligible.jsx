// src/components/australia88Page/VisaEligible.jsx
// What work counts: the industries, what usually doesn't, and the 417 / 462
// region explorer shared with the postcodes article.

import { useTranslation } from 'react-i18next';
import PublicSection from '../layout/PublicSection';
import GuideLink from './GuideLink';
import AURegionExplorer from '../blog/AURegionExplorer';

const VisaEligible = ({ id, lang }) => {
  const { t } = useTranslation();
  const industries = t('australia88Page.eligible.industries', { returnObjects: true });

  return (
    <PublicSection id={id} title={t('australia88Page.eligible.title')} subtitle={t('australia88Page.eligible.subtitle')}>
      <div className="grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div>
          <h3 className="font-semibold text-slate-900">{t('australia88Page.eligible.industriesTitle')}</h3>
          <ul className="mt-3 space-y-2 list-disc pl-5 marker:text-pink-500 text-sm text-slate-700 leading-relaxed">
            {Array.isArray(industries) && industries.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4 self-start">
          <h3 className="font-semibold text-slate-900">{t('australia88Page.eligible.notTitle')}</h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">{t('australia88Page.eligible.notText')}</p>
        </div>
      </div>

      <div className="mt-8 border-t border-slate-100 pt-6">
        <AURegionExplorer lang={lang} bare />
      </div>

      <GuideLink lang={lang} slug="specified-work-eligible-postcodes-australia">{t('australia88Page.eligible.more')}</GuideLink>
    </PublicSection>
  );
};

export default VisaEligible;
