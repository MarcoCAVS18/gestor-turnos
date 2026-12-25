// src/services/payslipImage.js
// A photo of a payslip becomes a one-page PDF on the device, so it follows
// the PDF path end to end: OCR, the viewer with marks, device and cloud
// storage (storage.rules only takes PDFs under 2 MB).

import { MAX_PDF_BYTES, checkPayslipFile } from './payslipFileCheck';

// Long side in pixels: enough for OCR of small print, small enough to save
const MAX_SIDE = 2400;
const QUALITIES = [0.85, 0.7, 0.55];

const loadImage = (file) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image-decode')); };
  img.src = url;
});

const toCanvas = (img, maxSide) => {
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff'; // transparent PNGs would turn black in JPEG
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
};

/**
 * @param {File} file PNG or JPEG
 * @returns {Promise<File>} application/pdf, named like the photo
 */
export async function imageToPdf(file) {
  const { default: JsPDF } = await import('jspdf');
  const img = await loadImage(file);
  const baseName = (file.name || 'payslip').replace(/\.[^.]+$/, '');

  for (const side of [MAX_SIDE, 1800]) {
    const canvas = toCanvas(img, side);
    // Half a point per pixel: pdf.js renders the page at scale 2 for OCR,
    // which gives back the photo's own resolution.
    const w = canvas.width / 2;
    const h = canvas.height / 2;
    for (const quality of QUALITIES) {
      const doc = new JsPDF({ unit: 'pt', format: [w, h], orientation: w > h ? 'landscape' : 'portrait', compress: true });
      doc.addImage(canvas.toDataURL('image/jpeg', quality), 'JPEG', 0, 0, w, h);
      const blob = doc.output('blob');
      if (blob.size <= MAX_PDF_BYTES) {
        return new File([blob], `${baseName}.pdf`, { type: 'application/pdf' });
      }
    }
  }
  throw new Error('image-too-large');
}

/**
 * One upload, ready for the PDF path: checked by its bytes, a photo turned
 * into a PDF. `problem` is 'wrongType' | 'tooLarge' | 'readError'.
 * @param {File} file
 * @returns {Promise<{ file: File, fromPhoto: boolean } | { problem: string }>}
 */
export async function preparePayslipFile(file) {
  const check = await checkPayslipFile(file);
  if (!check.ok) return { problem: check.reason === 'size' ? 'tooLarge' : 'wrongType' };
  if (check.kind === 'pdf') return { file, fromPhoto: false };
  try {
    return { file: await imageToPdf(file), fromPhoto: true };
  } catch {
    return { problem: 'readError' };
  }
}
