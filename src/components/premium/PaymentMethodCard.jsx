// src/components/premium/PaymentMethodCard.jsx

import React from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, History } from 'lucide-react';
import { useThemeColors } from '../../hooks/useThemeColors';
import Card from '../ui/Card';

const PaymentMethodCard = ({ subscription, totalInvested, onOpenBillingPortal, portalLoading }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  return (
    <Card className="p-5 h-full">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">{t('premium.payment.title')}</h2>
      <div className="space-y-3">
        {/* Payment method */}
        <div>
          <p className="font-medium text-gray-900 dark:text-gray-100">
            {subscription?.paymentMethod || t('premium.payment.cardOnFile')}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t('premium.payment.defaultMethod')}</p>
        </div>

        {/* Total invested */}
        {totalInvested && (
          <div className="border-t border-gray-200 pt-3 dark:border-slate-700">
            <p className="font-medium tabular-nums text-gray-900 dark:text-gray-100">{totalInvested}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{t('premium.payment.totalInvested')}</p>
          </div>
        )}

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={onOpenBillingPortal}
            disabled={portalLoading}
            className="flex items-center justify-center gap-2 p-2.5 rounded-xl transition-colors text-sm font-medium disabled:opacity-50"
            style={{ backgroundColor: portalLoading ? colors.transparent5 : colors.transparent10, color: colors.primaryText }}
            onMouseEnter={(e) => !portalLoading && (e.currentTarget.style.backgroundColor = colors.transparent20)}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = portalLoading ? colors.transparent5 : colors.transparent10}
          >
            {portalLoading ? (
              <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <FileText size={14} />
            )}
            <span>{t('premium.payment.invoices')}</span>
          </button>
          <button
            onClick={onOpenBillingPortal}
            disabled={portalLoading}
            className="flex items-center justify-center gap-2 p-2.5 rounded-xl transition-colors text-sm font-medium disabled:opacity-50"
            style={{ backgroundColor: portalLoading ? colors.transparent5 : colors.transparent10, color: colors.primaryText }}
            onMouseEnter={(e) => !portalLoading && (e.currentTarget.style.backgroundColor = colors.transparent20)}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = portalLoading ? colors.transparent5 : colors.transparent10}
          >
            {portalLoading ? (
              <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <History size={14} />
            )}
            <span>{t('premium.payment.history')}</span>
          </button>
        </div>
      </div>
    </Card>
  );
};

export default PaymentMethodCard;
