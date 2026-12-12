// src/components/share/visaStories/ProfileStory.jsx
// "Profile": the user's visa profile (from buildVisaShareStats) on a stack of
// tilted cards, with a gradient diamond emblem and one stat that backs it up.

import React from 'react';
import { StoryCanvas, StoryFooter, BrandGradient, Sparkle, PALETTE, W, wrapText } from './primitives';

// Front card colour per profile, from Orary's palette
const CARD = {
  finisher: PALETTE.lime,
  fullTimer: PALETTE.orange,
  steady: PALETTE.indigo,
  starter: PALETTE.cyan,
  hunter: PALETTE.purple,
};
const DARK_TEXT = new Set([PALETTE.lime, PALETTE.cyan]);

const CX = W / 2;
const EMBLEM_Y = 700;

const diamond = (size) => `M${CX},${EMBLEM_Y - size} L${CX + size},${EMBLEM_Y} L${CX},${EMBLEM_Y + size} L${CX - size},${EMBLEM_Y} Z`;

const ProfileStory = ({ stats, t, primary }) => {
  const card = CARD[stats.profile] || PALETTE.purple;
  const ink = DARK_TEXT.has(card) ? PALETTE.ink : PALETTE.paper;
  const key = `australia88.share.profile.${stats.profile}`;
  const lines = wrapText(t(`${key}.desc`), 30, 3);
  const chip = stats.profile === 'fullTimer'
    ? t('australia88.share.profile.chipFullTime', { count: stats.fullTimeWeeks })
    : t('australia88.share.profile.chipWeeks', { count: stats.weeksWorked, hours: stats.hours });

  return (
    <StoryCanvas background={primary} title={t(`${key}.title`)}>
      <defs>
        <BrandGradient id="profile-emblem" color={primary} x1={0} y1={0} x2={1} y2={1} />
      </defs>

      <text x={CX} y={240} fontSize={60} fontWeight={800} fill={PALETTE.paper} textAnchor="middle">
        {t('australia88.share.profile.heading')}
      </text>

      {/* Stack */}
      <rect x={130} y={380} width={820} height={1080} rx={44} fill={PALETTE.yellow} transform={`rotate(-7 ${CX} 920)`} />
      <rect x={130} y={380} width={820} height={1080} rx={44} fill={PALETTE.lime} transform={`rotate(5 ${CX} 920)`} />
      <rect x={130} y={380} width={820} height={1080} rx={44} fill={card} />

      {/* Emblem */}
      <path d={diamond(220)} fill="url(#profile-emblem)" />
      <path d={diamond(150)} fill={PALETTE.yellow} />
      <path d={diamond(86)} fill={PALETTE.paper} />
      <Sparkle x={300} y={500} size={30} />
      <Sparkle x={790} y={560} size={40} />
      <Sparkle x={330} y={900} size={22} />

      <text x={CX} y={1080} fontSize={78} fontWeight={900} fill={ink} textAnchor="middle" letterSpacing={-2}>{t(`${key}.title`)}</text>
      {lines.map((line, i) => (
        <text key={line} x={CX} y={1160 + i * 52} fontSize={38} fontWeight={500} fill={ink} textAnchor="middle">{line}</text>
      ))}

      <rect x={CX - 330} y={1330} width={660} height={76} rx={38} fill="none" stroke={ink} strokeWidth={4} />
      <text x={CX} y={1381} fontSize={34} fontWeight={700} fill={ink} textAnchor="middle">{chip}</text>

      <StoryFooter tone="dark" />
    </StoryCanvas>
  );
};

export default ProfileStory;
