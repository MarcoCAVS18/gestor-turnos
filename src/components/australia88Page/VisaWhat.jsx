// src/components/australia88Page/VisaWhat.jsx
// What the days are (second and third visa, separate counts) and what changes
// in 2027, with the link to the full guide.

import { useTranslation } from 'react-i18next';
import PublicSection from '../layout/PublicSection';
import GuideLink from './GuideLink';
import { WHM_RULES_POST_SLUG } from '../../utils/blog';

const RULES_2027 = ['item1', 'item2', 'item3', 'item4', 'item5'];

const VisaWhat = ({ id, lang }) => {
  const { t } = useTranslation();
  return (
    <PublicSection id={id} title={t('australia88Page.what.title')}>
      <p className="text-slate-600 leading-relaxed">{t('australia88Page.what.body1')}</p>
      {/* The key point stands out by size alone: no tinted box, no side stripe */}
      <p className="mt-6 text-lg font-medium leading-snug text-slate-900 sm:text-xl sm:leading-snug">
        {t('australia88Page.what.body2')}
      </p>

      <div className="mt-8">
        <h3 className="font-semibold text-slate-900">{t('australia88Page.rules2027.title')}</h3>
        <ul className="mt-3 divide-y divide-slate-200 border-y border-slate-200 text-sm leading-relaxed text-slate-700">
          {RULES_2027.map((key) => <li key={key} className="py-3">{t(`australia88Page.rules2027.${key}`)}</li>)}
        </ul>
      </div>
      <GuideLink lang={lang} slug={WHM_RULES_POST_SLUG}>{t('australia88Page.rules2027.link')}</GuideLink>
    </PublicSection>
  );
};

export default VisaWhat;
