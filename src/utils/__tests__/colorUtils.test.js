import { contrastRatio, ensureContrast, generateColorVariations, MIN_TEXT_CONTRAST } from '../colorUtils';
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
