// src/components/ui/Modal/index.jsx

import React, { useEffect, useId } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useIsMobile } from '../../../hooks/useIsMobile';
import Flex from '../Flex';

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  className = '',
  showCloseButton = true,
  mobileFullScreen = false
}) => {
  const titleId = useId();
  const isMobile = useIsMobile();
  const { t } = useTranslation();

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

  if (!isOpen) return null;

  const getSizeClasses = () => {
    if (isMobile) {
      return mobileFullScreen 
        ? 'w-full h-full max-w-none max-h-none' 
        : 'w-full max-w-none mx-4 max-h-[90vh]';
    }
    
    const sizes = {
      sm: 'max-w-sm',
      md: 'max-w-md',
      lg: 'max-w-lg',
      xl: 'max-w-xl',
      '2xl': 'max-w-2xl'
    };
    return sizes[size] || sizes.md;
  };

  const getContainerClasses = () => {
    if (isMobile) {
      return mobileFullScreen
        ? 'fixed inset-0 z-50'
        : 'fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4'; 
    }
    return 'fixed inset-0 z-50 overflow-y-auto flex min-h-screen items-center justify-center p-4';
  };

  const getModalClasses = () => {
    const baseClasses = 'relative bg-white dark:bg-slate-800 shadow-xl';
    
    if (isMobile) {
      return mobileFullScreen
        ? `${baseClasses} w-full h-full` 
        : `${baseClasses} w-full rounded-t-xl md:rounded-xl`; 
    }
    
    return `${baseClasses} rounded-xl w-full`;
  };

  return (
    <div className={getContainerClasses()}>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal: announced as a dialog, named by its title */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={`${getModalClasses()} ${getSizeClasses()} ${className}`}
      >
        {/* Header */}
        {(title || showCloseButton) && (
          <Flex variant="between" className={`
            p-4 border-b border-gray-200 dark:border-slate-700
            ${isMobile ? 'sticky top-0 bg-white dark:bg-slate-800 z-10' : ''}
            ${isMobile && mobileFullScreen ? 'pt-6' : ''}
          `}>
            <div className="flex items-center flex-1">
              {title && (
                <h2 id={titleId} className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white truncate">
                  {title}
                </h2>
              )}
            </div>

            {showCloseButton && (
              <button
                onClick={onClose}
                aria-label={t('common.close')}
                className="ml-4 p-2 text-gray-500 hover:text-gray-600 hover:bg-gray-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors flex-shrink-0"
              >
                <X size={isMobile ? 24 : 20} />
              </button>
            )}
          </Flex>
        )}
        
        {/* Content */}
        <div className={`
          ${(title || showCloseButton) ? 'p-4 md:p-6' : 'p-4 md:p-6'}
          ${isMobile && mobileFullScreen ? 'flex-1 overflow-y-auto' : ''}
          ${isMobile && !mobileFullScreen ? 'max-h-[70vh] overflow-y-auto' : ''}
        `}>
          {children}
        </div>
        
        {/* Footer */}
        {footer && (
          <div className={`
            flex justify-end gap-3 p-4 md:p-6 border-t border-gray-200 dark:border-slate-700
            ${isMobile ? 'sticky bottom-0 bg-white dark:bg-slate-800' : ''}
            ${isMobile && mobileFullScreen ? 'pb-6' : ''}
          `}>
            {footer}
          </div>
        )}
        
        {isMobile && !mobileFullScreen && (
          <div className="absolute top-2 left-1/2 transform -translate-x-1/2">
            <div className="w-10 h-1 bg-gray-300 dark:bg-slate-600 rounded-full"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;