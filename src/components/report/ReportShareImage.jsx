// src/components/report/ReportShareImage.jsx
// The Premium report's image: one period at a glance (earned, hours, shifts,
// where it came from, which days) as a 1080×1350 SVG, drawn to JPG by
// renderSvgToImage. Pink on white and greys, like the PDF.

import React from 'react';
import { OraryMark } from '../brand/OraryLogo';
import { STORY_FONT_CSS, STORY_FONT_FAMILY } from '../../services/share/storyImage';

export const REPORT_IMAGE_SIZE = { width: 1080, height: 1350 };
const { width: W, height: H } = REPORT_IMAGE_SIZE;
const X = 80;
const INNER = W - X * 2;
const C = { accent: '#DB2777', ink: '#111827', muted: '#6B7280', line: '#F3F4F6' };

const ReportShareImage = ({ report, t, money, number, periodLabel }) => {
  const { summary: s } = report;
  const jobs = report.byWork.slice(0, 4);
  const maxJob = Math.max(...jobs.map((j) => j.gross), 1);
  const maxDay = Math.max(...report.byWeekday.map((d) => d.gross), 1);
  const stats = [
    [t('report.image.hours'), number(s.hours)],
    [t('report.image.shifts'), String(s.shifts)],
    [t('report.image.perHour'), money(s.perHour)],
  ];
  const dayW = INNER / 7;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      fontFamily={`${STORY_FONT_FAMILY}, Poppins, sans-serif`}
      role="img"
      aria-label={t('report.image.title')}
    >
      <defs>
        <style dangerouslySetInnerHTML={{ __html: STORY_FONT_CSS }} />
      </defs>
      <rect width={W} height={H} fill="#FFFFFF" />

      <text x={X} y={120} fontSize={34} fontWeight={600} fill={C.muted}>{periodLabel}</text>
      <text x={X} y={190} fontSize={56} fontWeight={800} fill={C.ink} letterSpacing={-1}>{t('report.image.title')}</text>

      <text x={X} y={300} fontSize={32} fontWeight={600} fill={C.muted}>{t('report.image.earned')}</text>
      <text x={X} y={400} fontSize={110} fontWeight={800} fill={C.ink} letterSpacing={-3}>{money(s.gross)}</text>
      <rect x={X} y={428} width={90} height={10} rx={5} fill={C.accent} />

      {stats.map(([label, value], i) => (
        <g key={label} transform={`translate(${X + i * (INNER / 3)}, 520)`}>
          <text fontSize={30} fontWeight={600} fill={C.muted}>{label}</text>
          <text y={64} fontSize={52} fontWeight={800} fill={C.ink}>{value}</text>
        </g>
      ))}

      <text x={X} y={700} fontSize={32} fontWeight={700} fill={C.ink}>{t('report.image.topJobs')}</text>
      {jobs.map((j, i) => {
        const y = 750 + i * 78;
        return (
          <g key={j.workId}>
            <text x={X} y={y + 26} fontSize={30} fontWeight={600} fill={C.ink}>{j.name.length > 22 ? `${j.name.slice(0, 21)}…` : j.name}</text>
            <text x={W - X} y={y + 26} fontSize={30} fontWeight={700} fill={C.ink} textAnchor="end">{money(j.gross)}</text>
            <rect x={X} y={y + 42} width={INNER} height={14} rx={7} fill={C.line} />
            <rect x={X} y={y + 42} width={Math.max(14, (j.gross / maxJob) * INNER)} height={14} rx={7} fill={C.accent} />
          </g>
        );
      })}

      <text x={X} y={1060} fontSize={32} fontWeight={700} fill={C.ink}>{t('report.image.byWeekday')}</text>
      {report.byWeekday.map((d, i) => {
        const h = Math.max(6, (d.gross / maxDay) * 100);
        const cx = X + i * dayW + dayW / 2;
        return (
          <g key={d.day}>
            <rect x={cx - 30} y={1190 - h} width={60} height={h} rx={10} fill={d.gross ? C.accent : C.line} />
            <text x={cx} y={1228} fontSize={26} fontWeight={600} fill={C.muted} textAnchor="middle">{t(`report.weekdays.${d.day}`)}</text>
          </g>
        );
      })}

      <rect x={X} y={1258} width={INNER} height={2} fill={C.line} />
      <OraryMark x={X} y={1268} size={64} color={C.accent} />
      <text x={X + 78} y={1318} fontSize={40} fontWeight={900} fill={C.ink} letterSpacing={-1}>Orary.</text>
      <text x={W - X} y={1314} fontSize={24} fontWeight={700} fill={C.muted} textAnchor="end" letterSpacing={1}>ORARY.APP</text>
    </svg>
  );
};

export default ReportShareImage;
