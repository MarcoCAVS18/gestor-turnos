// src/services/payslipFileCheck.js
// What the payslip upload takes: a PDF or a photo of the payslip, checked by
// its first bytes (the extension and the browser's `accept` can't be trusted:
// drag and drop skips `accept`, and a renamed .mp4 says .pdf).

export const MAX_PDF_BYTES = 2 * 1024 * 1024;      // same cap as storage.rules
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;   // phone photos; shrunk before saving
export const MAX_FILES_PER_UPLOAD = 10;

// For <input accept>: a hint only, the real check is below. On iPhone the
// photo picker turns HEIC photos into JPEG when HEIC isn't listed.
export const PAYSLIP_ACCEPT = 'application/pdf,image/png,image/jpeg';

const startsWith = (bytes, sig, offset = 0) => sig.every((b, i) => bytes[offset + i] === b);

/** 'pdf' | 'png' | 'jpeg' | null, from the file's first bytes. */
export const sniffKind = (bytes) => {
  if (!bytes || bytes.length < 4) return null;
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) return 'pdf';                    // %PDF-
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png';
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'jpeg';
  return null;
};

const readHead = (file, n = 16) => {
  const blob = file.slice(0, n);
  if (blob.arrayBuffer) return blob.arrayBuffer().then((buf) => new Uint8Array(buf));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(blob);
  });
};

/**
 * @param {File} file
 * @returns {Promise<{ ok: true, kind: 'pdf'|'png'|'jpeg' } | { ok: false, reason: 'type'|'size'|'empty' }>}
 */
export const checkPayslipFile = async (file) => {
  if (!file || !file.size) return { ok: false, reason: 'empty' };
  let kind = null;
  try {
    kind = sniffKind(await readHead(file));
  } catch {
    kind = null;
  }
  if (!kind) return { ok: false, reason: 'type' };
  const max = kind === 'pdf' ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (file.size > max) return { ok: false, reason: 'size' };
  return { ok: true, kind };
};

/**
 * Splits a selection into the files to read and the ones turned away.
 * @param {FileList|File[]} files
 */
export const sortPayslipFiles = async (files) => {
  const list = Array.from(files || []);
  const accepted = [];
  const rejected = [];
  for (const [i, file] of list.entries()) {
    if (i >= MAX_FILES_PER_UPLOAD) {
      rejected.push({ file, reason: 'count' });
      continue;
    }
    // eslint-disable-next-line no-await-in-loop
    const res = await checkPayslipFile(file);
    if (res.ok) accepted.push({ file, kind: res.kind });
    else rejected.push({ file, reason: res.reason });
  }
  return { accepted, rejected };
};
