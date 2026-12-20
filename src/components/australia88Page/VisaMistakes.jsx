// src/components/australia88Page/VisaMistakes.jsx
// The four mistakes that cost people days, numbered.

import { useTranslation } from 'react-i18next';
import PublicSection from '../layout/PublicSection';

const VisaMistakes = ({ id }) => {
  const { t } = useTranslation();
  const items = t('australia88Page.mistakes.items', { returnObjects: true });

  return (
    <PublicSection id={id} title={t('australia88Page.mistakes.title')}>
      <ol className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {Array.isArray(items) && items.map(([title, text], idx) => (
          <li key={title} className="flex gap-4">
            <span className="text-3xl font-bold leading-none tabular-nums text-pink-200">{idx + 1}</span>
            <div>
              <h3 className="font-semibold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </PublicSection>
  );
};

export default VisaMistakes;
