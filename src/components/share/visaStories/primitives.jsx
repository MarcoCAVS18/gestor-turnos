// src/components/share/visaStories/primitives.jsx
// Building blocks shared by every share story (1080×1920 SVG):
// canvas, Orary brand gradient, star shapes, text wrapping and the footer
// with the logo. Colours come from Orary's palette (PREDEFINED_COLORS) and
// brand gradient (brandGradientStops), never ad-hoc values.

import React from 'react';
import { PREDEFINED_COLORS } from '../../../constants/colors';
import { brandGradientStops } from '../../../utils/colorUtils';
import { OraryMark } from '../../brand/OraryLogo';
import { STORY_SIZE, STORY_FONT_FAMILY, STORY_FONT_CSS } from '../../../services/share/storyImage';

export const W = STORY_SIZE.width;
export const H = STORY_SIZE.height;

const byName = Object.fromEntries(PREDEFINED_COLORS.map((c) => [c.name.toLowerCase(), c.value]));
export const PALETTE = {
  pink: byName.pink,
  indigo: byName.indigo,
  purple: byName.purple,
  yellow: byName.yellow,
  orange: byName.orange,
  lime: byName.lime,
  cyan: byName.cyan,
  green: byName.green,
  ink: '#0F172A', // slate-900, the app's dark surface
  paper: '#FFFFFF',
};

/** Root <svg> of a story, with the story fonts declared. */
export const StoryCanvas = ({ background = PALETTE.paper, children, title }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={W}
    height={H}
    viewBox={`0 0 ${W} ${H}`}
    fontFamily={`${STORY_FONT_FAMILY}, Poppins, sans-serif`}
    role="img"
    aria-label={title}
  >
    {/* Raw CSS: the exporter swaps these URLs for embedded fonts by exact match */}
    <defs>
      <style dangerouslySetInnerHTML={{ __html: STORY_FONT_CSS }} />
    </defs>
    <rect width={W} height={H} fill={background} />
    {children}
  </svg>
);

/**
 * Orary's brand gradient (same stops as the animated cards) as an SVG gradient.
 * Diagonal by default; pass x/y to change the direction.
 */
export const BrandGradient = ({ id, color, x1 = 0, y1 = 0, x2 = 1, y2 = 1 }) => (
  <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
    {brandGradientStops(color).map((s) => (
      <stop key={s.offset} offset={s.offset} stopColor={s.color} />
    ))}
  </linearGradient>
);

/** Path for a star / burst with `points` tips. */
export const starPath = (cx, cy, outer, inner, points, rotationDeg = 0) => {
  const step = Math.PI / points;
  const rot = (rotationDeg * Math.PI) / 180 - Math.PI / 2;
  let d = '';
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = rot + i * step;
    d += `${i === 0 ? 'M' : 'L'}${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }
  return `${d}Z`;
};

/** Small four-point sparkle. */
export const Sparkle = ({ x, y, size = 28, color = PALETTE.paper }) => (
  <path d={starPath(x, y, size, size * 0.28, 4)} fill={color} />
);

/** Greedy word wrap for SVG text (which doesn't wrap by itself). */
export const wrapText = (text = '', maxChars = 28, maxLines = 3) => {
  const lines = [];
  text.split(/\s+/).forEach((word) => {
    const last = lines[lines.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= maxChars) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  });
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1]}…`;
    return kept;
  }
  return lines;
};

/**
 * Logo first: the Orary mark, the wordmark and the site, along the bottom.
 * @param {'light'|'dark'} tone - text colour for light or dark backgrounds
 */
export const StoryFooter = ({ tone = 'dark', markColor, urlColor, y = 1700 }) => {
  const text = tone === 'light' ? PALETTE.ink : PALETTE.paper;
  return (
    <g>
      <OraryMark x={70} y={y - 40} size={170} color={markColor || text} />
      <text x={250} y={y + 72} fontSize={76} fontWeight={900} fill={text} letterSpacing={-2}>Orary.</text>
      <text x={W - 80} y={y + 68} fontSize={36} fontWeight={700} fill={urlColor || text} textAnchor="end" letterSpacing={1}>
        ORARY.APP
      </text>
    </g>
  );
};

/** Number with at most one decimal, in the user's locale. */
export const formatDays = (n, locale) =>
  new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(n || 0);

/** "23 Nov" style date from "YYYY-MM-DD". */
export const formatShortDate = (dateKey, locale) => {
  if (!dateKey) return null;
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale, { day: 'numeric', month: 'short' });
};
