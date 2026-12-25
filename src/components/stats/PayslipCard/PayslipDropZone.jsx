// src/components/stats/PayslipCard/PayslipDropZone.jsx
// Zona para arrastrar y soltar recibos en PDF o foto (o hacer click para elegir).
// Dos variantes:
//   compact=false → bloque grande con ícono centrado (estado IDLE)
//   compact=true  → "botón" con altura uniforme alineable al lado de Manual

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Upload, Lock } from 'lucide-react';
import { useThemeColors } from '../../../hooks/useThemeColors';

const PayslipDropZone = ({ compact = false, onFiles, onClick }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [dragActive, setDragActive] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    // Everything goes to the byte check (payslipFileCheck), which says what
    // it turned away instead of dropping files silently by name.
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length > 0 && onFiles) onFiles(files);
  };

  const sharedHandlers = {
    onDragOver: (e) => { e.preventDefault(); setDragActive(true); },
    onDragLeave: () => setDragActive(false),
    onDrop: handleDrop,
    onClick,
  };

  if (compact) {
    return (
      <div
        {...sharedHandlers}
        className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border-2 border-dashed cursor-pointer transition-colors text-sm font-medium text-gray-700 dark:text-gray-200"
        style={{
          borderColor: dragActive ? colors.primary : undefined,
          backgroundColor: dragActive ? colors.transparent10 : 'transparent',
        }}
      >
        <Upload size={16} style={{ color: colors.primary }} />
        {t('payslip.dropzone.addMore')}
      </div>
    );
  }

  return (
    <div
      {...sharedHandlers}
      className="border-2 border-dashed rounded-3xl px-8 py-20 text-center cursor-pointer transition-colors"
      style={{
        borderColor: dragActive ? colors.primary : undefined,
        backgroundColor: dragActive ? colors.transparent10 : 'transparent',
      }}
    >
      <div
        className="mx-auto mb-5 flex items-center justify-center w-24 h-24 rounded-3xl"
        style={{ backgroundColor: colors.transparent10 }}
      >
        <Upload size={42} style={{ color: colors.primary }} />
      </div>
      <p className="text-base font-semibold text-gray-800 dark:text-gray-200">
        {t('payslip.dropzone.title')}
      </p>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
        {t('payslip.dropzone.subtitle')}
      </p>
      <p className="mt-6 mx-auto max-w-sm flex items-start justify-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
        <Lock size={13} className="flex-shrink-0 mt-0.5" aria-hidden="true" />
        <span>{t('payslip.dropzone.privacy')}</span>
      </p>
    </div>
  );
};

export default PayslipDropZone;
