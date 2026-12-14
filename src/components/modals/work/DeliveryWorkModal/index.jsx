// src/components/modals/work/DeliveryWorkModal/index.jsx

import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pen, Plus } from 'lucide-react';
import { useApp } from '../../../../contexts/AppContext';
import { useConfigContext } from '../../../../contexts/ConfigContext';
import { useIsMobile } from '../../../../hooks/useIsMobile';
import BaseModal from '../../base/BaseModal';
import DeliveryWorkForm from '../../../forms/work/DeliveryWorkForm';
import logger from '../../../../utils/logger';

const DeliveryWorkModal = ({ isOpen, onClose, work }) => {
  const { t } = useTranslation();
  const { addDeliveryJob, editDeliveryJob } = useApp();
  const { deliveryEnabled, savePreferences } = useConfigContext();
  const isMobile = useIsMobile();
  const formId = useId();
  const [loading, setLoading] = useState(false);

  const handleSave = async (deliveryData) => {
    try {
      setLoading(true);
      if (work) {
        await editDeliveryJob(work.id, deliveryData);
      } else {
        await addDeliveryJob(deliveryData);
        // Auto-enable the delivery toggle the first time a delivery job is created
        if (!deliveryEnabled) {
          await savePreferences({ deliveryEnabled: true });
        }
      }
      setLoading(false);
      onClose();
    } catch (error) {
      logger.error('Error saving delivery work:', error);
      setLoading(false);
    }
  };

  const handleClose = () => {
    setLoading(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={handleClose}
      title={work ? t('works.editDeliveryWork') : t('works.newDeliveryWork')}
      icon={work ? Pen : Plus}
      loading={loading}
      maxWidth="lg"
      variant="sheet"
      showActions
      onCancel={handleClose}
      formId={formId}
      saveText={work ? t('common.saveChanges') : t('works.createWork')}
    >
      <DeliveryWorkForm id={formId} work={work} onSubmit={handleSave} isMobile={isMobile} />
    </BaseModal>
  );
};

export default DeliveryWorkModal;