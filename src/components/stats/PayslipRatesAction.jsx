// src/components/stats/PayslipRatesAction.jsx
// "Update rates": an inline link that opens the payslip's rates next to the
// job's in a Modal, with the button to apply them. Inline on purpose: the
// cards that show it ("Shifts vs payslip", the pay check) keep their height,
// so nothing next to them stretches.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../ui/Modal';
import PayslipRatesOffer from './PayslipRatesOffer';
import { useThemeColors } from '../../hooks/useThemeColors';

// offer: usePayslipRateOffer().rateOffer
const PayslipRatesAction = ({ offer, formatMoney, className = '' }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  if (!offer) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`font-medium hover:underline ${className}`}
        style={{ color: colors.primaryText }}
      >
        {t('payslipRates.updateRates')}
      </button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title={t('payslipRates.updateRates')} size="sm">
        <PayslipRatesOffer
          changes={offer.changes}
          formatMoney={formatMoney}
          title={t('payslipRates.offerTitle', { name: offer.workName })}
          workName={offer.workName}
          applying={offer.applying}
          onApply={async () => {
            await offer.onApply();
            setOpen(false);
          }}
        />
      </Modal>
    </>
  );
};

export default PayslipRatesAction;
