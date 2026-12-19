// src/components/australia88Page/VisaFaq.jsx
// Short questions people ask about the days. The same list feeds the FAQPage
// structured data (see visaJsonLd).

import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import VisaSection from './VisaSection';

const VisaFaq = ({ id }) => {
  const { t } = useTranslation();
  const items = t('australia88Page.faq.items', { returnObjects: true });

  return (
    <VisaSection id={id} title={t('australia88Page.faq.title')}>
      <div className="divide-y divide-slate-200 border-y border-slate-200">
        {Array.isArray(items) && items.map(([q, a]) => (
          <details key={q} className="group py-3.5">
            <summary className="flex cursor-pointer list-none items-center gap-3 font-medium text-slate-800 [&::-webkit-details-marker]:hidden">
              <span className="flex-1">{q}</span>
              <ChevronDown size={16} className="shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{a}</p>
          </details>
        ))}
      </div>
    </VisaSection>
  );
};

export default VisaFaq;
