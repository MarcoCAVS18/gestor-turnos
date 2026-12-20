// src/components/australia88Page/VisaEvidence.jsx
// The proof to keep while working, as a checklist the reader can tick (not
// saved, it's just for them), and the cash-in-hand warning.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import PublicSection from '../layout/PublicSection';
import GuideLink from './GuideLink';

const VisaEvidence = ({ id, lang }) => {
  const { t } = useTranslation();
  const items = t('australia88Page.evidence.items', { returnObjects: true });
  const [done, setDone] = useState({});

  return (
    <PublicSection id={id} title={t('australia88Page.evidence.title')} subtitle={t('australia88Page.evidence.subtitle')}>
      <ul className="divide-y divide-slate-100 border-y border-slate-100">
        {Array.isArray(items) && items.map((item) => (
          <li key={item}>
            <label className="flex cursor-pointer items-start gap-3 py-3 text-sm text-slate-700 leading-relaxed">
              <input
                type="checkbox"
                checked={!!done[item]}
                onChange={() => setDone((prev) => ({ ...prev, [item]: !prev[item] }))}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-pink-600"
              />
              <span className={done[item] ? 'text-slate-400 line-through' : ''}>{item}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-5 border-l-2 border-pink-500 pl-4">
        <h3 className="font-semibold text-slate-900">{t('australia88Page.evidence.cashTitle')}</h3>
        <p className="mt-1 text-sm text-slate-600 leading-relaxed">{t('australia88Page.evidence.cashText')}</p>
      </div>
      <GuideLink lang={lang} slug="working-holiday-visa-evidence-payslips">{t('australia88Page.evidence.more')}</GuideLink>
    </PublicSection>
  );
};

export default VisaEvidence;
