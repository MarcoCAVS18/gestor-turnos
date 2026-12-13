// src/components/ui/Card/index.jsx

import React from 'react';

const Card = ({
  children,
  className = '',
  padding = 'md',
  shadow = 'md',
  rounded = 'xl',
  borderColor,
  borderPosition = 'none',
  borderWidth = '1',
  hover = false,
  interactive = false,
  onClick,
  variant = 'default',
  ...props
}) => {
  const getPaddingClasses = () => {
    const paddings = {
      none: '',
      xs: 'p-2',
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
      xl: 'p-8'
    };
    // `in`, not `||`: 'none' maps to '' (falsy) and used to fall back to p-4
    return padding in paddings ? paddings[padding] : paddings.md;
  };

  const getShadowClasses = () => {
    const shadows = {
      none: '',
      sm: 'shadow-sm',
      md: 'shadow-md',
      lg: 'shadow-lg',
      xl: 'shadow-xl'
    };
    return shadows[shadow] || shadows.md;
  };

  const getRoundedClasses = () => {
    const roundeds = {
      none: '',
      sm: 'rounded-sm',
      md: 'rounded-md',
      lg: 'rounded-lg',
      xl: 'rounded-xl',
      '2xl': 'rounded-2xl'
    };
    return roundeds[rounded] || roundeds.xl;
  };

  const getBorderClasses = () => {
    if (!borderColor || borderPosition === 'none') return '';
    
    const positions = {
      left: `border-l-${borderWidth}`,
      right: `border-r-${borderWidth}`,
      top: `border-t-${borderWidth}`,
      bottom: `border-b-${borderWidth}`,
      all: `border-${borderWidth}`
    };
    
    return positions[borderPosition] || '';
  };

  const getVariantClasses = () => {
    const variants = {
      default: 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700',
      elevated: 'bg-white dark:bg-slate-800',
      outlined: 'bg-white dark:bg-slate-800 border-2 border-gray-300 dark:border-slate-600',
      ghost: 'bg-transparent',
      gradient: 'bg-gradient-to-br from-white to-gray-50 dark:from-slate-800 dark:to-slate-900 border-gray-200 dark:border-slate-700',
      transparent: 'bg-transparent border-none shadow-none',
      // New surface variants for better contrast in Dark Mode
      surface: 'bg-gray-50 dark:bg-[rgba(255,255,255,0.05)] border-gray-200 dark:border-[rgba(255,255,255,0.08)]',
      surface2: 'bg-gray-100 dark:bg-[rgba(255,255,255,0.08)] border-gray-200 dark:border-[rgba(255,255,255,0.12)]',
      surface3: 'bg-gray-150 dark:bg-[rgba(255,255,255,0.12)] border-gray-200 dark:border-[rgba(255,255,255,0.15)]',
    };
    return variants[variant] || variants.default;
  };

  const getInteractiveClasses = () => {
    if (!interactive && !onClick && !hover) return '';
    
    return 'transition-all duration-200 cursor-pointer hover:shadow-lg hover:-translate-y-0.5 active:shadow-md';
  };

  const getBorderStyle = () => {
    if (!borderColor || borderPosition === 'none') return {};
    
    return {
      [`border${borderPosition === 'all' ? '' : '-' + borderPosition}-color`]: borderColor
    };
  };

  const combinedClassName = `
    ${getVariantClasses()}
    ${getPaddingClasses()} 
    ${variant !== 'transparent' ? getShadowClasses() : ''} 
    ${getRoundedClasses()} 
    ${getBorderClasses()}
    ${getInteractiveClasses()}
    ${className}
  `.trim().replace(/\s+/g, ' ');

  return (
    <div
      className={combinedClassName}
      style={getBorderStyle()}
      onClick={interactive || onClick ? onClick : undefined}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;