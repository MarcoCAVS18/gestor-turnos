// src/components/australia88Page/VisaWhat.jsx
// What the days are (second and third visa, separate counts) and what changes
// in 2027, with the link to the full guide.

import { useTranslation } from 'react-i18next';
import PublicSection from '../layout/PublicSection';
import GuideLink from './GuideLink';
import { WHM_RULES_POST_SLUG } from '../../utils/blog';

const RULES_2027 = ['item1', 'item2', 'item3', 'item4'];

const VisaWhat = ({ id, lang }) => {
  const { t } = useTranslation();
  return (
    <PublicSection id={id} title={t('australia88Page.what.title')}>
      <p className="text-slate-600 leading-relaxed">{t('australia88Page.what.body1')}</p>
      <p className="mt-4 rounded-2xl border-l-4 border-pink-500 bg-pink-50 px-4 py-4 font-medium leading-relaxed text-slate-700">
        {t('australia88Page.what.body2')}
      </p>

      <div className="mt-6 rounded-2xl bg-slate-50 p-5">
        <h3 className="font-semibold text-slate-900">{t('australia88Page.rules2027.title')}</h3>
        <ul className="mt-3 space-y-2 text-sm text-slate-700 leading-relaxed list-disc pl-5 marker:text-pink-500">
          {RULES_2027.map((key) => <li key={key}>{t(`australia88Page.rules2027.${key}`)}</li>)}
        </ul>
      </div>
      <GuideLink lang={lang} slug={WHM_RULES_POST_SLUG}>{t('australia88Page.rules2027.link')}</GuideLink>
    </PublicSection>
  );
};

export default VisaWhat;
