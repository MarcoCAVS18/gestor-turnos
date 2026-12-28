// src/components/modals/liveMode/shared/LiveModalButton.jsx
// Buttons for the Live Mode gradient. "primary" is solid white, "secondary" is
// outlined in white with white text. The colours go through Button's
// bgColor/textColor: its inline style beats any text-white/bg-white class.

import React from 'react';
import Button from '../../../ui/Button';
import { useThemeColors } from '../../../../hooks/useThemeColors';

const LiveModalButton = ({ variant = 'primary', className = '', ...props }) => {
  const colors = useThemeColors();
  const isPrimary = variant === 'primary';
  return (
    <Button
      variant="solid"
      bgColor={isPrimary ? '#ffffff' : 'transparent'}
      textColor={isPrimary ? colors.primaryStrong : '#ffffff'}
      className={`font-semibold ${isPrimary ? 'shadow-lg' : 'ring-2 ring-inset ring-white'} ${className}`}
      {...props}
    />
  );
};

export default LiveModalButton;
