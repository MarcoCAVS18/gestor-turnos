// src/utils/ogImage.js
// Preview image of each public page (the card WhatsApp, iMessage, X… show with
// a shared link). The files don't live in the repo: `npm run build:prod` draws
// one per page into build/og/ (scripts/og-images.js), from that page's title.

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/** "/es/blog/x" → "https://orary.app/og/es/blog/x.jpg"; "/" → "…/og/home.jpg" */
export const ogImageUrl = (path) =>
  `https://orary.app/og${path === '/' ? '/home' : path.replace(/\/$/, '')}.jpg`;
