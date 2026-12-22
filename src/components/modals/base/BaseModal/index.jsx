// src/components/modals/base/BaseModal/index.jsx
// Unified base component for all modals
//
// variant="sheet": on mobile it becomes a bottom sheet (thumb reach, keeps
// context, iOS/Android pattern); on desktop it stays a centered dialog.
// footerSummary: live summary shown next to the save button (e.g. "8h · $241").
// footer: custom buttons pinned under the content (instead of showActions),
// so they stay in view however long the content gets.

import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useThemeColors } from '../../../../hooks/useThemeColors';
import { useIsMobile } from '../../../../hooks/useIsMobile';
import Flex from '../../../ui/Flex';
import Button from '../../../ui/Button';

const BaseModal = ({
  isOpen,
  onClose,
  title,
  icon: Icon,
  subtitle,
  loading = false,
  maxWidth = 'lg', // 'sm' | 'md' | 'lg' | 'xl'
  children,
  showActions = false,
  onCancel,
  saveText,
  saveLoadingText,
  cancelText,
  formId,
  isSaveDisabled = false,
  variant = 'dialog', // 'dialog' | 'sheet'
  footerSummary,
  footer,
}) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const isMobile = useIsMobile();
  const modalRef = useRef(null);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Focus trap + Escape key + restore focus on close
  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement;
    const modal = modalRef.current;
    if (!modal) return;

    const focusable = modal.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    // Focus the dialog, not its first control: no ring on the close button and
    // no keyboard popping up on mobile. Tab still moves inside the dialog.
    modal.focus({ preventScroll: true });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) { last?.focus(); e.preventDefault(); }
      } else {
        if (document.activeElement === last) { first?.focus(); e.preventDefault(); }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const finalSaveText = saveText || t('common.save');
  const finalCancelText = cancelText || t('common.cancel');
  const finalSaveLoadingText = saveLoadingText || `${finalSaveText}...`;

  // Set max width according to prop
  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl'
  };

  const isSheet = variant === 'sheet' && isMobile;

  return createPortal(
    <div
      className={`fixed inset-0 bg-black/50 flex justify-center ${isSheet ? 'items-end' : 'items-center p-4'}`}
      style={{ zIndex: 9999 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="base-modal-title"
        tabIndex={-1}
        // Both variants animate the same properties: isMobile can settle after
        // mount, and a half-finished opacity animation would leave it faded.
        initial={isSheet ? { y: '100%', opacity: 1, scale: 1 } : { y: 0, opacity: 0, scale: 0.97 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={isSheet ? { type: 'spring', damping: 32, stiffness: 320 } : { duration: 0.15 }}
        className={`bg-white dark:bg-slate-900 shadow-2xl w-full relative overflow-hidden flex flex-col outline-none ${
          isSheet ? 'max-h-[92dvh] rounded-t-3xl' : `${maxWidthClasses[maxWidth]} max-h-[90vh] rounded-2xl`
        }`}
      >
        {isSheet && (
          <div className="flex justify-center pt-2.5 pb-1" aria-hidden="true">
            <span className="w-10 h-1.5 rounded-full bg-gray-300 dark:bg-slate-600" />
          </div>
        )}

        {/* Header */}
        <Flex variant="between"
          className={`sticky top-0 bg-white dark:bg-slate-900 z-10 px-4 md:px-6 ${isSheet ? 'pb-3 pt-1' : 'border-b py-3 min-h-[60px]'}`}
          style={{ borderBottomColor: colors.transparent20 }}
        >
          <div className="flex-1 pr-4 min-w-0">
            {typeof title === 'string' ? (
              <div className="flex items-center">
                {Icon && <Icon className="mr-2 h-5 w-5" style={{ color: colors.primary }} />}
                <h2
                  id="base-modal-title"
                  className={`font-semibold truncate text-gray-900 dark:text-gray-100 ${isMobile ? 'text-lg' : 'text-xl'}`}
                >
                  {title}
                </h2>
              </div>
            ) : (
              title
            )}

            {/* Optional subtitle */}
            {subtitle && (
              <p className="text-sm font-normal text-gray-500 dark:text-gray-400 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="flex-shrink-0 p-2 rounded-full transition-colors bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-600 dark:text-gray-300"
            disabled={loading}
          >
            <X size={18} />
          </button>
        </Flex>

        {/* Content with optimized scroll; room from the edges so selected
            options and focus rings are never cut */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 pb-5 pt-3">
          {children}
        </div>

        {/* Actions Footer: custom buttons, or the standard cancel + save */}
        {(footer || showActions) && (
          <div
            className="border-t bg-white dark:bg-slate-900 px-4 md:px-6 pt-3"
            style={{
              borderTopColor: colors.transparent20,
              paddingBottom: isSheet ? 'calc(0.75rem + env(safe-area-inset-bottom))' : '0.75rem',
            }}
          >
            {footer || (
            <div className={`flex gap-3 ${isSheet ? 'flex-col' : 'items-center'}`}>
              {footerSummary && <div className="flex-1 min-w-0">{footerSummary}</div>}
              <div className={`flex gap-3 ${isSheet ? 'w-full' : 'ml-auto'}`}>
                <Button
                  variant="cancel"
                  onClick={onCancel}
                  disabled={loading}
                  className={isSheet ? 'flex-1' : 'flex-none'}
                >
                  {finalCancelText}
                </Button>
                <Button
                  type="submit"
                  form={formId}
                  loading={loading}
                  loadingText={finalSaveLoadingText}
                  disabled={loading || isSaveDisabled}
                  themeColor={colors.primary}
                  className={isSheet ? 'flex-[2]' : 'flex-none'}
                >
                  {finalSaveText}
                </Button>
              </div>
            </div>
            )}
          </div>
        )}
      </motion.div>
    </div>,
    document.body
  );
};

export default BaseModal;
