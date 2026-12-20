// src/components/australia88Page/VisaFaq.jsx
// Short questions people ask about the days. The same list feeds the FAQPage
// structured data (utils/faqJsonLd).

import { useTranslation } from 'react-i18next';
import PublicSection from '../layout/PublicSection';
import FaqList from '../ui/FaqList';

const VisaFaq = ({ id }) => {
  const { t } = useTranslation();
  return (
    <PublicSection id={id} title={t('australia88Page.faq.title')}>
      <FaqList items={t('australia88Page.faq.items', { returnObjects: true })} />
    </PublicSection>
  );
};

export default VisaFaq;
