// src/hooks/useThemeColors.js

import { useApp } from '../contexts/AppContext';
import { ensureContrast, ACCENT_TEXT } from '../utils/colorUtils';

/**
 * Hook that provides the application's theme colors
 * with consistent fallback values
 * @returns {object} Object with theme colors and utilities
 */
export const useThemeColors = () => {
  const { thematicColors } = useApp();
  
  // Main base color
  const primary = thematicColors?.base || '#EC4899';
  
  // Automatically derive colors if not available
  const primaryDark = thematicColors?.dark || darkenColor(primary, 20);
  
  return {
    // Main colors
    primary,
    primaryDark,
    // The accent darkened just enough for white text on it (4.5:1)
    primaryStrong: thematicColors?.strong || ensureContrast(primary),
    // The accent as text: darker in light mode, as is in dark mode. A CSS
    // var(), so don't append alpha to it (use primary for tints).
    primaryText: ACCENT_TEXT,

    // Transparencies
    transparent5: thematicColors?.transparent5 || `${primary}0D`, // 5% opacity
    transparent10: thematicColors?.transparent10 || `${primary}1A`, // 10% opacity
    transparent20: thematicColors?.transparent20 || `${primary}33`, // 20% opacity
    transparent30: thematicColors?.transparent30 || `${primary}4D`, // 30% opacity
    transparent50: thematicColors?.transparent50 || `${primary}80`, // 50% opacity

    // Surface colors for Dark Mode (better contrast on dark backgrounds)
    surface: thematicColors?.surface || 'rgba(255, 255, 255, 0.05)',
    surface2: thematicColors?.surface2 || 'rgba(255, 255, 255, 0.08)',
    surface3: thematicColors?.surface3 || 'rgba(255, 255, 255, 0.12)',
    surfaceHover: thematicColors?.surfaceHover || 'rgba(255, 255, 255, 0.15)',

    // Text colors
    textContrast: thematicColors?.textContrast || '#ffffff',

    // Utilities
    getRingColor: () => primary,
    getHoverColor: () => primaryDark,
    getBorderColor: () => thematicColors?.transparent20 || `${primary}33`,
  };
};

/**
 * Helper function to darken a hexadecimal color
 * @param {string} hex - Hexadecimal color (ex: '#EC4899')
 * @param {number} percent - Darkening percentage (0-100)
 * @returns {string} Darkened color
 */
function darkenColor(hex, percent) {
  // Remove the # if present
  const color = hex.replace('#', '');
  
  // Convert to RGB
  const r = parseInt(color.substr(0, 2), 16);
  const g = parseInt(color.substr(2, 2), 16);
  const b = parseInt(color.substr(4, 2), 16);
  
  // Apply darkening
  const factor = (100 - percent) / 100;
  const newR = Math.round(r * factor);
  const newG = Math.round(g * factor);
  const newB = Math.round(b * factor);
  
  // Convert back to hex
  return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
}