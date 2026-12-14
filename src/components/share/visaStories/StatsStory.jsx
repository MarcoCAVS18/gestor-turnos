// src/components/share/visaStories/StatsStory.jsx
// "Stats": dark story led by the user's photo (the Orary logo if they have
// none) inside layered bursts, then the numbers of the year in a two-column grid.

import React from 'react';
import { OraryMark } from '../../brand/OraryLogo';
import {
  StoryCanvas, StoryFooter, BrandGradient, starPath, PALETTE, W, formatDays, formatShortDate,
} from './primitives';

const CX = W / 2;
const CY = 560;

const Stat = ({ x, y, label, value, color }) => (
  <g>
    <text x={x} y={y} fontSize={38} fontWeight={500} fill="#CBD5E1">{label}</text>
    <text x={x} y={y + 88} fontSize={78} fontWeight={800} fill={color} letterSpacing={-1}>{value}</text>
  </g>
);

const StatsStory = ({ stats, t, locale, primary, photo }) => {
  const date = formatShortDate(stats.finishDate, locale);
  const cells = [
    { label: t('australia88.share.stats.days'), value: `${formatDays(stats.days, locale)}/${stats.goal}`, color: primary },
    { label: t('australia88.share.stats.finish'), value: date ? `${stats.finishIsEstimate ? '≈ ' : ''}${date}` : '—', color: PALETTE.yellow },
    { label: t('australia88.share.stats.weeks'), value: String(stats.weeksWorked), color: PALETTE.yellow },
    { label: t('australia88.share.stats.hours'), value: new Intl.NumberFormat(locale).format(stats.hours), color: PALETTE.yellow },
    { label: t('australia88.share.stats.fullWeeks'), value: String(stats.fullTimeWeeks), color: PALETTE.yellow },
    { label: t('australia88.share.stats.bestWeek'), value: stats.bestWeek ? `+${formatDays(stats.bestWeek.visaDays, locale)}` : '—', color: PALETTE.yellow },
  ];

  return (
    <StoryCanvas background={PALETTE.ink} title={t('australia88.share.stats.aria')}>
      <defs>
        <BrandGradient id="stats-badge" color={primary} x1={0} y1={0} x2={1} y2={1} />
        <clipPath id="stats-photo">
          <rect x={CX - 196} y={CY - 196} width={392} height={392} rx={76} />
        </clipPath>
      </defs>

      {/* Logo in bursts */}
      {[[-170, -110], [170, -110], [-170, 110], [170, 110]].map(([dx, dy]) => (
        <circle key={`${dx}${dy}`} cx={CX + dx} cy={CY + dy} r={240} fill={PALETTE.indigo} />
      ))}
      <path d={starPath(CX, CY, 440, 330, 16)} fill={PALETTE.orange} />
      <path d={starPath(CX, CY, 380, 290, 16, 11)} fill={PALETTE.yellow} />
      <rect x={CX - 220} y={CY - 220} width={440} height={440} rx={96} fill="url(#stats-badge)" />
      {photo ? (
        // Gradient frame around the photo, cropped to fill the square
        <image
          href={photo}
          x={CX - 196}
          y={CY - 196}
          width={392}
          height={392}
          preserveAspectRatio="xMidYMid slice"
          clipPath="url(#stats-photo)"
        />
      ) : (
        <OraryMark x={CX - 190} y={CY - 205} size={380} color={PALETTE.paper} />
      )}

      <text x={CX} y={1040} fontSize={52} fontWeight={800} fill={PALETTE.paper} textAnchor="middle">
        {t('australia88.share.stats.heading', { year: stats.year })}
      </text>

      {cells.map((c, i) => (
        <Stat key={c.label} x={i % 2 === 0 ? 110 : 590} y={1150 + Math.floor(i / 2) * 175} label={c.label} value={c.value} color={c.color} />
      ))}

      <StoryFooter tone="dark" markColor={primary} urlColor={PALETTE.yellow} />
    </StoryCanvas>
  );
};

export default StatsStory;
