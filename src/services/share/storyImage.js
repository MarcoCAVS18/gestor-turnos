// src/services/share/storyImage.js
// Turns a share story (a React <svg> element) into a PNG.
//
// Stories are drawn as plain SVG rather than captured with html2canvas: big
// clipped type, star shapes and gradients come out exact, and the result is
// the same on web and in the native app. An SVG drawn as an image can't load
// external fonts, so the Poppins faces it uses are embedded as data URIs.

import { renderToStaticMarkup } from 'react-dom/server';
import logger from '../../utils/logger';

export const STORY_SIZE = { width: 1080, height: 1920 };

// Font family used by every story. Weights 800/900 only ship as .ttf.
export const STORY_FONT_FAMILY = 'OraryStory';
const FONT_FILES = [
  { weight: 500, file: 'Poppins-Medium.woff2', format: 'woff2' },
  { weight: 600, file: 'Poppins-SemiBold.woff2', format: 'woff2' },
  { weight: 700, file: 'Poppins-Bold.woff2', format: 'woff2' },
  { weight: 800, file: 'Poppins-ExtraBold.ttf', format: 'truetype' },
  { weight: 900, file: 'Poppins-Black.ttf', format: 'truetype' },
];
const FONT_BASE = '/assets/fonts/poppins/';

const fontFaceCss = (src) =>
  FONT_FILES.map(({ weight, file, format }) =>
    `@font-face{font-family:'${STORY_FONT_FAMILY}';src:url('${src(file)}') format('${format}');font-weight:${weight};font-style:normal;}`
  ).join('');

/** @font-face rules with plain URLs, for the in-app preview. */
export const STORY_FONT_CSS = fontFaceCss((file) => FONT_BASE + file);

const toDataUri = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(blob);
});

let embeddedCssPromise = null;
/** Same rules with the fonts inlined (fetched once per session). */
const getEmbeddedFontCss = () => {
  if (!embeddedCssPromise) {
    embeddedCssPromise = Promise.all(
      FONT_FILES.map(async ({ file }) => {
        const res = await fetch(FONT_BASE + file);
        if (!res.ok) throw new Error(`font ${file}: ${res.status}`);
        return [file, await toDataUri(await res.blob())];
      })
    ).then((entries) => {
      const uris = Object.fromEntries(entries);
      return fontFaceCss((file) => uris[file]);
    }).catch((err) => {
      embeddedCssPromise = null; // retry next time
      throw err;
    });
  }
  return embeddedCssPromise;
};

const loadImage = (url) => new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error('story svg failed to load'));
  img.src = url;
});

/**
 * Draws an SVG element (with the story fonts) to an image.
 * @param {React.ReactElement} element - renders <svg>
 * @param {{ width: number, height: number, type?: 'image/png'|'image/jpeg', quality?: number }} o
 * @returns {Promise<Blob>}
 */
export const renderSvgToImage = async (element, { width, height, type = 'image/png', quality = 0.92 }) => {
  const [markup, fontCss] = await Promise.all([
    Promise.resolve(renderToStaticMarkup(element)),
    getEmbeddedFontCss(),
  ]);
  // Swap the preview's URL-based faces for the embedded ones
  const svg = markup.replace(STORY_FONT_CSS, fontCss);

  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = await loadImage(url);
    if (img.decode) await img.decode().catch(() => {});
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (type === 'image/jpeg') { // JPEG has no transparency
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(img, 0, 0, width, height);
    return await new Promise((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('canvas toBlob failed'))), type, quality)
    );
  } catch (err) {
    logger.error('renderSvgToImage failed', err);
    throw err;
  } finally {
    URL.revokeObjectURL(url);
  }
};

/**
 * @param {React.ReactElement} storyElement - a story component (renders <svg>)
 * @returns {Promise<Blob>} image/png, STORY_SIZE
 */
export const renderStoryToPng = (storyElement) => renderSvgToImage(storyElement, STORY_SIZE);
