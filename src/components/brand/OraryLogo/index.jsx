// src/components/brand/OraryLogo/index.jsx
// Orary logo as vector data + components. Single source for the mark's paths
// (taken verbatim from public/assets/SVG/logo.svg): the animated loader and
// the share stories import them from here instead of keeping their own copy.

import React from 'react';

export const LOGO_VIEWBOX = { width: 852.69, height: 852.17 };

// Base shape (the "smile" and the two dangling drops)
export const LOGO_BASE_PATH = 'M137.67,342.17v48.69c0,7.27,16.89,27.07,23.06,31.59,30.56,22.44,52.4.71,82.43-4.68,37.45-6.73,72.35,4.24,102.01,26.88,6.86-2.2,11.54-7.66,17.96-11.11,42.52-22.91,82.72-24.44,125.25-.49,4.59,2.58,15.31,12.09,19.04,11.72,29.6-22.6,64.77-33.71,102.14-26.99,29.96,5.39,51.6,27.31,82.43,4.68,6.17-4.54,23.06-24.32,23.06-31.59v-48.69h30.74v45.27c0,27.91-27.51,58.87-52.51,68.77-49.09,19.45-73.11-13.95-115.74-9.82-15.97,1.55-40.59,11.56-50.19,24.44,8.98,13.43,15.39,29.21,18.1,45.21,5.07,29.92-1.37,61.43-37.94,62-57.59.89-43.23-77.02-21.5-108.39-25.77-25.43-67.13-30.2-99.32-14.23-7.8,3.87-12.77,9.19-20.02,13.35,3.21,9.74,9.26,17.2,12.62,27.22,9.86,29.39,13.39,77.57-27.47,81.71-61.72,6.24-50.7-73.58-26.48-106.86-9.81-13.04-33.73-22.84-50.19-24.44-43.8-4.24-66.18,29.45-115.74,9.82-24.99-9.9-52.51-40.86-52.51-68.77v-45.27h30.77ZM347.75,497.63c-2.99-2.87-5.8,6.48-6.41,8.08-3.05,8.06-11.25,39.22.46,41.47,25.23,4.83,10.08-37.77,5.94-49.55h0ZM514.74,545.02c5.52-5.8-.97-37.61-5.05-44.46-1.3-2.18-1.71-3.53-4.73-2.93-3.42,11.29-17.45,46.02-.06,50.57,2.49.71,8.44-1.69,9.86-3.18h-.01Z';

// The three round "o" shapes, left → middle → right
export const LOGO_CIRCLE_PATHS = [
  'M263.69,274.32c85.8-1.47,90.86,124.78,11.46,132.76-98.24,9.87-99.63-131.26-11.46-132.76h0ZM261.93,305c-31.36,4.33-45.03,42.29-20.08,63.68,30.65,26.28,74.21-8.29,55.36-45.12-6.15-12.01-21.87-20.42-35.28-18.56h0Z',
  'M420.89,274.33c86.69-6.01,97.59,122.97,16.38,132.58-96.24,11.37-103.02-126.57-16.38-132.58h0ZM422.54,305.02c-46.86,5.76-40.45,74.05,4.59,73.07,49.6-1.08,44.36-79.09-4.59-73.07h0Z',
  'M586.37,274.5c85.87-1.33,88.05,124.8,11.64,132.58-99.95,10.16-101.11-131.18-11.64-132.58ZM581.36,305.01c-54.85,8.96-26.85,95.94,23.56,67.98,36.43-20.21,14.99-74.27-23.56-67.98h0Z',
];

/**
 * The mark as an SVG group, to place inside another <svg>.
 * @param {number} x, y - top-left corner
 * @param {number} size - width (height follows the viewBox ratio)
 */
export const OraryMark = ({ x = 0, y = 0, size = 100, color = '#EC4899' }) => {
  const scale = size / LOGO_VIEWBOX.width;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color} fillRule="evenodd">
      <path d={LOGO_BASE_PATH} />
      {LOGO_CIRCLE_PATHS.map((d) => <path key={d.slice(0, 16)} d={d} />)}
    </g>
  );
};

/** Standalone logo. */
const OraryLogo = ({ size = 48, color = '#EC4899', title = 'Orary' }) => (
  <svg width={size} height={size} viewBox={`0 0 ${LOGO_VIEWBOX.width} ${LOGO_VIEWBOX.height}`} role="img" aria-label={title}>
    <OraryMark size={LOGO_VIEWBOX.width} color={color} />
  </svg>
);

export default OraryLogo;
