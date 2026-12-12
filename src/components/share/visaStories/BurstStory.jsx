// src/components/share/visaStories/BurstStory.jsx
// "Burst": Orary brand gradient, layered stars framing a progress ring with
// the days, and the finish line (or days to go) underneath.

import React from 'react';
import {
  StoryCanvas, StoryFooter, BrandGradient, Sparkle, starPath, PALETTE, W, formatDays, formatShortDate,
} from './primitives';

const CX = W / 2;
const CY = 760;
const RING_R = 250;
const RING = 2 * Math.PI * RING_R;

const BurstStory = ({ stats, t, locale, primary }) => {
  const days = formatDays(stats.days, locale);
  const date = formatShortDate(stats.finishDate, locale);

  let headline;
  if (stats.remaining <= 0) headline = t('australia88.share.burst.done', { goal: stats.goal });
  else if (date) headline = t(stats.finishIsEstimate ? 'australia88.share.burst.finishAbout' : 'australia88.share.burst.finish', { date });
  else headline = t('australia88.share.burst.remaining', { count: Math.ceil(stats.remaining) });

  return (
    <StoryCanvas background={primary} title={t('australia88.share.count.aria', { days, goal: stats.goal })}>
      <defs>
        <BrandGradient id="burst-bg" color={primary} x1={0} y1={0} x2={1} y2={1} />
      </defs>
      <rect width={W} height={1920} fill="url(#burst-bg)" />

      <path d={starPath(CX, CY, 500, 400, 24)} fill={PALETTE.yellow} />
      <path d={starPath(CX, CY, 430, 330, 12, 15)} fill={PALETTE.orange} />
      <circle cx={CX} cy={CY} r={310} fill={PALETTE.paper} />
      <circle cx={CX} cy={CY} r={RING_R} fill="none" stroke="#F1F5F9" strokeWidth={34} />
      <circle
        cx={CX} cy={CY} r={RING_R} fill="none" stroke={primary} strokeWidth={34} strokeLinecap="round"
        strokeDasharray={`${(RING * stats.percent) / 100} ${RING}`}
        transform={`rotate(-90 ${CX} ${CY})`}
      />
      <text x={CX} y={CY + 50} fontSize={days.length > 3 ? 170 : 210} fontWeight={900} fill={PALETTE.ink} textAnchor="middle" letterSpacing={-6}>{days}</text>
      <text x={CX} y={CY + 125} fontSize={50} fontWeight={700} fill="#64748B" textAnchor="middle">{t('australia88.share.burst.of', { goal: stats.goal })}</text>

      <Sparkle x={150} y={260} size={44} />
      <Sparkle x={930} y={330} size={30} />
      <Sparkle x={890} y={1230} size={40} />
      <Sparkle x={190} y={1180} size={26} />

      <text x={CX} y={1380} fontSize={46} fontWeight={700} fill={PALETTE.paper} textAnchor="middle" opacity={0.9}>
        {t('australia88.share.burst.title', { year: stats.year })}
      </text>
      <text x={CX} y={1490} fontSize={86} fontWeight={900} fill={PALETTE.paper} textAnchor="middle" letterSpacing={-2}>{headline}</text>

      <StoryFooter tone="dark" />
    </StoryCanvas>
  );
};

export default BurstStory;
