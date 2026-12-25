// src/components/alerts/DeleteAlert/index.jsx

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2, AlertCircle } from 'lucide-react';
import Button from '../../ui/Button';
import Flex from '../../ui/Flex';
import { useThemeColors } from '../../../hooks/useThemeColors';

// Titles per kind: the type used to be interpolated raw ("¿Eliminar work?").
const TITLE_KEYS = {
  work: 'alerts.delete.titles.work',
  shift: 'alerts.delete.titles.shift',
  payslip: 'alerts.delete.titles.payslip',
};

/**
 * Confirmation before deleting something.
 * - details: plain lines (first one in bold), used by shifts.
 * - children: a richer summary, used by works.
 * - warning: the text of the warning box; true shows the generic one.
 */
const DeleteAlert = ({
  visible,
  onCancel,
  onConfirm,
  deleting = false,
  type = 'item',
  title,
  details = [],
  warning,
  confirmText,
  cancelText,
  children
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();

  if (!visible) return null;

  const finalTitle = title || t(TITLE_KEYS[type] || 'alerts.delete.title');
  const warningText = typeof warning === 'string' ? warning : t('alerts.delete.warning');

  return (
    <Flex variant="center" className="fixed inset-0 bg-black bg-opacity-50 p-4 z-[9999]">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-alert-title"
        className="bg-white dark:bg-slate-800 rounded-xl shadow-xl max-w-sm w-full animate-fadeIn"
      >
        <div className="p-6">
          <Flex variant="center" className="w-12 h-12 bg-red-100 dark:bg-red-500/15 rounded-full mx-auto mb-4">
            <Trash2 size={22} className="text-red-600 dark:text-red-400" aria-hidden="true" />
          </Flex>

          <h3 id="delete-alert-title" className="text-lg font-semibold text-center text-gray-900 dark:text-gray-100 mb-4">
            {finalTitle}
          </h3>

          {children}

          {!children && details.length > 0 && (
            <div className="bg-gray-50 dark:bg-white/5 rounded-lg p-3 mb-4">
              <div className="text-sm space-y-1">
                {details.map((detail, index) => (
                  <p
                    key={index}
                    className={index === 0 ? 'font-medium text-gray-900 dark:text-gray-100' : 'text-gray-600 dark:text-gray-300'}
                  >
                    {detail}
                  </p>
                ))}
              </div>
            </div>
          )}

          {warning && (
            <div className="flex gap-2.5 rounded-lg border-l-4 border-red-400 bg-red-50 dark:bg-red-500/10 px-3 py-2.5 mb-5">
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-500 dark:text-red-400" aria-hidden="true" />
              <p className="text-sm leading-snug text-red-900 dark:text-red-100">{warningText}</p>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              onClick={onCancel}
              variant="cancel"
              className="flex-1"
              disabled={deleting}
              themeColor={colors.primary}
            >
              {cancelText || t('common.cancel')}
            </Button>
            <Button
              onClick={onConfirm}
              variant="danger"
              className="flex-1"
              loading={deleting}
              themeColor={colors.primary}
            >
              {confirmText || t('common.delete')}
            </Button>
          </div>
        </div>
      </div>
    </Flex>
  );
};

export default DeleteAlert;
