// src/components/australia88Page/VisaCounting.jsx
// The counting rules (same method as australia88Service) and four worked weeks.

import { useTranslation } from 'react-i18next';
import PublicSection from '../layout/PublicSection';
import { PINK } from '../landing/landingFormat';

const RULE_KEYS = ['rule1', 'rule2', 'rule3'];
const EXAMPLE_KEYS = ['ex1', 'ex2', 'ex3', 'ex4'];

const VisaCounting = ({ id }) => {
  const { t } = useTranslation();
  return (
    <PublicSection id={id} title={t('australia88Page.formula.title')} subtitle={t('australia88Page.formula.subtitle')}>
      <ul className="space-y-2.5 list-disc pl-5 marker:text-pink-500 text-slate-700 leading-relaxed">
        {RULE_KEYS.map((key) => <li key={key}>{t(`australia88Page.formula.${key}`)}</li>)}
      </ul>

      <table className="mt-6 w-full overflow-hidden rounded-2xl text-sm ring-1 ring-slate-200">
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3 text-left">{t('australia88Page.formula.col1')}</th>
            <th scope="col" className="px-4 py-3 text-right">{t('australia88Page.formula.col2')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {EXAMPLE_KEYS.map((key) => (
            <tr key={key}>
              <td className="px-4 py-3.5 font-medium text-slate-700">{t(`australia88Page.formula.${key}Week`)}</td>
              <td className="px-4 py-3.5 text-right">
                <span className="inline-block rounded-lg bg-pink-50 px-3 py-1 font-bold tabular-nums" style={{ color: PINK }}>
                  {t(`australia88Page.formula.${key}Days`)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-4 text-xs text-slate-500 leading-relaxed">{t('australia88Page.formula.note')}</p>
    </PublicSection>
  );
};

export default VisaCounting;
