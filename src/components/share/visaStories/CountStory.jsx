// src/components/share/visaStories/CountStory.jsx
// "Count": the days number repeated in bold bands of Orary colours, cropped at
// both edges, with a tilted sticker for context and the logo on a white base.

import React from 'react';
import { StoryCanvas, StoryFooter, PALETTE, W, formatDays } from './primitives';

const BAND_H = 222;
const BANDS = 7;

const StickerLine = ({ y, size, weight, children }) => (
  <text x={W / 2} y={y} fontSize={size} fontWeight={weight} fill={PALETTE.paper} textAnchor="middle">{children}</text>
);

const CountStory = ({ stats, t, locale, primary }) => {
  const days = formatDays(stats.days, locale);
  const colors = [primary, PALETTE.yellow, PALETTE.indigo, PALETTE.orange, PALETTE.lime, PALETTE.purple, PALETTE.cyan];
  const darkText = new Set([PALETTE.yellow, PALETTE.lime, PALETTE.cyan]);
  const row = `${days}  ${days}  ${days}  ${days}`;

  return (
    <StoryCanvas background={PALETTE.paper} title={t('australia88.share.count.aria', { days, goal: stats.goal })}>
      {Array.from({ length: BANDS }, (_, i) => {
        const fill = colors[i % colors.length];
        return (
          <g key={i}>
            <rect x={0} y={i * BAND_H} width={W} height={BAND_H} fill={fill} />
            <text
              x={i % 2 === 0 ? -60 : -230}
              y={i * BAND_H + BAND_H - 28}
              fontSize={250}
              fontWeight={900}
              letterSpacing={-10}
              fill={darkText.has(fill) ? PALETTE.ink : PALETTE.paper}
            >
              {row}
            </text>
          </g>
        );
      })}

      {/* Sticker */}
      <g transform={`rotate(-6 ${W / 2} 790)`}>
        <rect x={150} y={640} width={780} height={300} rx={36} fill={PALETTE.ink} />
        <StickerLine y={760} size={96} weight={900}>{t('australia88.share.count.of', { goal: stats.goal })}</StickerLine>
        <StickerLine y={850} size={44} weight={600}>{t('australia88.share.count.sub', { year: stats.year, percent: stats.percent })}</StickerLine>
      </g>

      <rect x={0} y={BANDS * BAND_H} width={W} height={1920 - BANDS * BAND_H} fill={PALETTE.paper} />
      <StoryFooter tone="light" markColor={primary} urlColor={primary} />
    </StoryCanvas>
  );
};

export default CountStory;
