// src/utils/colorUtils.js

/**
 * Converts a hex color to RGB values
 * @param {string} hex
 * @returns {Object}
 */
export const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };
  
  /**
   * Converts RGB values to hex
   * @param {number} r
   * @param {number} g
   * @param {number} b
   * @returns {string}
   */
  export const rgbToHex = (r, g, b) => {
    const toHex = (n) => {
      const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  };
  
  /** WCAG relative luminance of a hex colour (0 = black, 1 = white). */
  export const relativeLuminance = (hex) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return null;
    const lin = (v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * lin(rgb.r) + 0.7152 * lin(rgb.g) + 0.0722 * lin(rgb.b);
  };

  /** WCAG contrast ratio between two hex colours (1 to 21). */
  export const contrastRatio = (a, b) => {
    const la = relativeLuminance(a);
    const lb = relativeLuminance(b);
    if (la === null || lb === null) return null;
    const [hi, lo] = la > lb ? [la, lb] : [lb, la];
    return (hi + 0.05) / (lo + 0.05);
  };

  // WCAG AA for normal-size text
  export const MIN_TEXT_CONTRAST = 4.5;

  /**
   * The colour itself when it already reaches `min` contrast with `against`,
   * otherwise the same hue darkened just enough. For white text on a coloured
   * button: any accent the user picks stays readable, without changing it
   * where contrast doesn't matter (backgrounds, borders, charts).
   * @param {string} hex
   * @param {{ against?: string, min?: number }} [opts]
   * @returns {string} hex
   */
  export const ensureContrast = (hex, { against = '#ffffff', min = MIN_TEXT_CONTRAST } = {}) => {
    const rgb = hexToRgb(hex);
    if (!rgb || contrastRatio(hex, against) >= min) return hex;
    for (let step = 1; step <= 100; step += 1) {
      const k = 1 - step / 100;
      const candidate = rgbToHex(rgb.r * k, rgb.g * k, rgb.b * k);
      if (contrastRatio(candidate, against) >= min) return candidate;
    }
    return '#000000';
  };

  /** `a` mixed with `b`: weight 0 gives `a`, 1 gives `b`. */
  export const mixHex = (a, b, weight) => {
    const x = hexToRgb(a);
    const y = hexToRgb(b);
    if (!x || !y) return a;
    const m = (p, q) => p + (q - p) * weight;
    return rgbToHex(m(x.r, y.r), m(x.g, y.g), m(x.b, y.b));
  };

  // Grey of the light pages, seen through the cards without a background
  const LIGHT_PAGE = '#f3f4f6';

  /**
   * Coloured text on a light page: the colour darkened until it reads at 4.5:1
   * on white and on the colour's own pale tint (chips, selected options),
   * also when that tint sits straight on the grey page.
   * @param {string} hex
   * @returns {string} hex
   */
  export const readableOnLight = (hex) => ensureContrast(hex, { against: mixHex(LIGHT_PAGE, hex, 0.1) });

  // Dark cards (slate-800) and their tinted headers
  const DARK_SURFACE = '#1e293b';

  /**
   * Coloured text on a dark card: the colour itself, or lightened just enough
   * to read at 4.5:1. A near-black job colour (Uber Eats) used to vanish.
   * @param {string} hex
   * @returns {string} hex
   */
  export const readableOnDark = (hex) => {
    if (!hexToRgb(hex) || contrastRatio(hex, DARK_SURFACE) >= MIN_TEXT_CONTRAST) return hex;
    for (let step = 1; step <= 100; step += 1) {
      const candidate = mixHex(hex, '#ffffff', step / 100);
      if (contrastRatio(candidate, DARK_SURFACE) >= MIN_TEXT_CONTRAST) return candidate;
    }
    return '#ffffff';
  };

  // Coloured text that follows the theme: the darker accent in light mode,
  // the accent itself in dark mode (it already reads at 5:1 on slate-900).
  // ConfigContext keeps the two CSS variables up to date; index.css switches.
  export const ACCENT_TEXT = 'var(--orary-accent-text, #B33774)';

  /**
   * Style for text in a colour that isn't the theme accent (a job's colour):
   * same light/dark switch as ACCENT_TEXT, for one element. Use it with the
   * `text-readable` class.
   * @param {string} hex
   * @returns {Object} style
   */
  export const readableTextVars = (hex) => ({
    '--orary-readable-light': readableOnLight(hex),
    '--orary-readable-dark': readableOnDark(hex),
  });

  /**
   * Generates variations of a base color
   * @param {string} baseColor
   * @returns {Object}
   */
  export const generateColorVariations = (baseColor) => {
    const rgb = hexToRgb(baseColor);
    if (!rgb) return null;
  
    const { r, g, b } = rgb;
  
    return {
      base: baseColor,
      
      // Lighter variations
      light: rgbToHex(
        Math.min(255, r + 30),
        Math.min(255, g + 30),
        Math.min(255, b + 30)
      ),
      
      lighter: rgbToHex(
        Math.min(255, r + 60),
        Math.min(255, g + 60),
        Math.min(255, b + 60)
      ),
      
      // Darker variations
      dark: rgbToHex(
        Math.max(0, r - 40),
        Math.max(0, g - 40),
        Math.max(0, b - 40)
      ),
      
      darker: rgbToHex(
        Math.max(0, r - 80),
        Math.max(0, g - 80),
        Math.max(0, b - 80)
      ),
      
      // Opacity variations
      transparent5: `rgba(${r}, ${g}, ${b}, 0.05)`,
      transparent10: `rgba(${r}, ${g}, ${b}, 0.1)`,
      transparent20: `rgba(${r}, ${g}, ${b}, 0.2)`,
      transparent30: `rgba(${r}, ${g}, ${b}, 0.3)`,
      transparent50: `rgba(${r}, ${g}, ${b}, 0.5)`,

      // Contrasting text color
      textContrast: getContrastText(r, g, b),

      // Same hue, dark enough for white text on it (buttons, badges)
      strong: ensureContrast(baseColor),
      // Same hue, dark enough as text on white or on its own pale tint
      text: readableOnLight(baseColor),

      // Hover variation
      hover: rgbToHex(
        Math.max(0, r - 20),
        Math.max(0, g - 20),
        Math.max(0, b - 20)
      ),

      // Active variation
      active: rgbToHex(
        Math.max(0, r - 60),
        Math.max(0, g - 60),
        Math.max(0, b - 60)
      ),

      // Surface colors for better contrast in Dark Mode
      surface: 'rgba(255, 255, 255, 0.05)',      // Light overlay on dark backgrounds
      surface2: 'rgba(255, 255, 255, 0.08)',     // Slightly more prominent
      surface3: 'rgba(255, 255, 255, 0.12)',     // Even more prominent
      surfaceHover: 'rgba(255, 255, 255, 0.15)', // For hover states
    };
  };
  
  /**
   * Determines whether to use white or black text based on background luminance
   * @param {number} r
   * @param {number} g
   * @param {number} b
   * @returns {string}
   */
  const getContrastText = (r, g, b) => {
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
  };
  
  /**
   * Custom hook for theme color variations
   * @param {string} primaryColor
   * @returns {Object}
   */
  export const useThemeColors = (colorPrincipal) => {
    return generateColorVariations(colorPrincipal);
  };

  /**
   * Colour stops of Orary's brand gradient (dark → base → lighter → base →
   * dark), seamless at both ends. Single source for the CSS `flowingGradient`
   * and for SVG <linearGradient>s (share stories), so both look the same.
   * @param {string} baseColor - hex colour
   * @returns {Array<{ offset: number, color: string }>} offsets 0–1
   */
  export const brandGradientStops = (baseColor) => {
    const p = generateColorVariations(baseColor) || { lighter: baseColor, dark: baseColor };
    return [
      { offset: 0, color: p.dark },
      { offset: 0.25, color: baseColor },
      { offset: 0.5, color: p.lighter },
      { offset: 0.75, color: baseColor },
      { offset: 1, color: p.dark },
    ];
  };

  /**
   * Horizontal gradient that repeats seamlessly (it starts and ends on the same
   * colour), meant for the `.gradient-flow` class, which slides it left to right.
   * Pass it as `backgroundImage`, not `background`, so the class keeps its size.
   * The cards using it carry white text, so every stop is kept at 4.5:1 against
   * white (the light band of brandGradientStops sat at 2.2:1) and the sheen
   * only darkens: a white sheen washed out the greeting in the top-left corner.
   * @param {string} baseColor - hex colour
   * @returns {string}
   */
  export const flowingGradient = (baseColor) => {
    const sheen = 'linear-gradient(135deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.14) 100%)';
    const stops = brandGradientStops(baseColor)
      .map((s) => `${ensureContrast(s.color)} ${s.offset * 100}%`)
      .join(', ');
    return `${sheen}, linear-gradient(90deg, ${stops})`;
  };
