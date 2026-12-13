// src/components/modals/work/WorkModal/index.jsx

import React, { useState, useEffect, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Pen, Plus } from 'lucide-react';
import { useApp } from '../../../../contexts/AppContext';
import { useIsMobile } from '../../../../hooks/useIsMobile';
import BaseModal from '../../base/BaseModal';
import WorkForm from '../../../forms/work/WorkForm';
import WorkTypeSelector from '../../base/WorkTypeSelector';
import DeliveryWorkModal from '../DeliveryWorkModal';

const WorkModal = ({ isOpen, onClose, work, defaultWorkType = null }) => {
  const { t } = useTranslation();
  const { addJob, editJob, deliveryEnabled } = useApp();
  const isMobile = useIsMobile();
  const [showSelector, setShowSelector] = useState(false);
  const [selectedType, setSelectedType] = useState(null);
  const [loading, setLoading] = useState(false);
  const formId = useId();

  // Determine if showing selector
  useEffect(() => {
    if (isOpen && !work) {
      // If a default type is provided, skip the selector
      if (defaultWorkType) {
        setShowSelector(false);
        setSelectedType(defaultWorkType);
      } else if (deliveryEnabled) {
        // No default type, show selector if delivery is enabled
        setShowSelector(true);
        setSelectedType(null);
      } else {
        // Delivery not enabled, default to traditional
        setShowSelector(false);
        setSelectedType('traditional');
      }
    } else {
      setShowSelector(false);
    }
  }, [isOpen, work, deliveryEnabled, defaultWorkType]);

  const handleSelectType = (type) => {
    setSelectedType(type);
    setShowSelector(false);
  };

  const handleSave = async (workData) => {
    try {
      setLoading(true);

      if (work) {
        await editJob(work.id, workData);
      } else {
        await addJob(workData);
      }

      setSelectedType(null);
      setShowSelector(false);
      setLoading(false);
      onClose();
    } catch (error) {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedType(null);
    setShowSelector(false);
    setLoading(false);
    onClose();
  };

  if (!isOpen) return null;

  // If it is an existing delivery work, use the delivery modal directly
  if (work && work.type === 'delivery') {
    return (
      <DeliveryWorkModal
        isOpen={true}
        onClose={handleClose}
        work={work}
      />
    );
  }

  // If delivery was selected as type
  if (selectedType === 'delivery') {
    return (
      <DeliveryWorkModal
        isOpen={true}
        onClose={handleClose}
        work={null}
      />
    );
  }

  return (
    <BaseModal
      variant="sheet"
      isOpen={isOpen}
      onClose={handleClose}
      title={work ? t('works.editWork') : t('nav.newWork')}
      icon={work ? Pen : Plus}
      loading={loading}
      maxWidth="lg"
      showActions={!showSelector}
      onCancel={handleClose}
      formId={formId}
      saveText={work ? t('common.saveChanges') : t('works.createWork')}
    >
      {showSelector ? (
        <WorkTypeSelector
          onSelectType={handleSelectType}
          isMobile={isMobile}
        />
      ) : (
        <WorkForm
          id={formId}
          work={work}
          onSubmit={handleSave}
          isMobile={isMobile}
        />
      )}
    </BaseModal>
  );
};

export default WorkModal;
