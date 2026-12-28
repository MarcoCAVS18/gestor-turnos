import {
  contrastRatio, ensureContrast, generateColorVariations, MIN_TEXT_CONTRAST,
  mixHex, readableOnLight, readableOnDark, readableTextVars,
} from '../colorUtils';
import { PREDEFINED_COLORS, DEFAULT_THEME_COLOR } from '../../constants/colors';

describe('contrastRatio', () => {
  it('gives the WCAG extremes and known values', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
    expect(contrastRatio('#EC4899', '#ffffff')).toBeCloseTo(3.53, 2);
    expect(contrastRatio('#DB2777', '#ffffff')).toBeCloseTo(4.6, 1);
  });

  it('is null for something that is not a hex colour', () => {
    expect(contrastRatio('pink', '#ffffff')).toBeNull();
  });
});

describe('ensureContrast', () => {
  it('makes every accent in Settings readable under white text', () => {
    PREDEFINED_COLORS.forEach(({ value }) => {
      expect(contrastRatio(ensureContrast(value), '#ffffff')).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
    });
  });

  it('darkens only as much as needed', () => {
    const strong = ensureContrast(DEFAULT_THEME_COLOR);
    const ratio = contrastRatio(strong, '#ffffff');
    expect(ratio).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
    expect(ratio).toBeLessThan(5);
  });

  it('leaves colours that already pass, and non-colours, as they are', () => {
    expect(ensureContrast('#6D28D9')).toBe('#6D28D9');
    expect(ensureContrast('#BE185D')).toBe('#BE185D');
    expect(ensureContrast('rgba(0,0,0,0.5)')).toBe('rgba(0,0,0,0.5)');
  });
});

describe('generateColorVariations', () => {
  it('exposes the strong variant of the accent', () => {
    const v = generateColorVariations(DEFAULT_THEME_COLOR);
    expect(v.strong).toBe(ensureContrast(DEFAULT_THEME_COLOR));
    expect(v.base).toBe(DEFAULT_THEME_COLOR);
  });
});

describe('readable text on light pages', () => {
  it('mixes two colours', () => {
    expect(mixHex('#000000', '#ffffff', 0)).toBe('#000000');
    expect(mixHex('#000000', '#ffffff', 1)).toBe('#ffffff');
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080');
  });

  it('reads at 4.5:1 on white and on the colour\'s own pale tint', () => {
    PREDEFINED_COLORS.forEach(({ value }) => {
      const text = readableOnLight(value);
      expect(contrastRatio(text, '#ffffff')).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
      expect(contrastRatio(text, mixHex(value, '#ffffff', 0.88))).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
      expect(contrastRatio(text, mixHex('#f3f4f6', value, 0.1))).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
    });
  });

  it('gives a job colour its light and dark text values', () => {
    expect(readableTextVars('#10B981')).toEqual({
      '--orary-readable-light': readableOnLight('#10B981'),
      '--orary-readable-dark': '#10B981',
    });
  });

  it('exposes the text variant of the accent', () => {
    expect(generateColorVariations(DEFAULT_THEME_COLOR).text).toBe(readableOnLight(DEFAULT_THEME_COLOR));
  });
});

describe('readableOnDark', () => {
  it('lightens a near-black job colour until it reads on a dark card', () => {
    const out = readableOnDark('#121212'); // Uber Eats
    expect(out).not.toBe('#121212');
    expect(contrastRatio(out, '#1e293b')).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  });
  it('keeps a colour that already reads', () => {
    expect(readableOnDark('#10B981')).toBe('#10B981');
  });
});

describe('flowingGradient', () => {
  const { flowingGradient, contrastRatio } = require('../colorUtils');
  it('keeps every stop readable under white text', () => {
    PREDEFINED_COLORS.map(({ value }) => value).concat([DEFAULT_THEME_COLOR]).forEach((c) => {
      const hexes = flowingGradient(c).match(/#[0-9a-f]{6}/gi);
      expect(hexes.length).toBeGreaterThan(0);
      hexes.forEach((h) => expect(contrastRatio(h, '#ffffff')).toBeGreaterThanOrEqual(4.5));
    });
  });
});
