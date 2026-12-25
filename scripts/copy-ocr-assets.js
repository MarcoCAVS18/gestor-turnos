// scripts/copy-ocr-assets.js
// Copies the OCR (tesseract.js) worker, WebAssembly core and English language
// data into public/tesseract/ so scanned payslips are read from our own origin.
//
// Why: by default tesseract.js downloads these from cdn.jsdelivr.net and starts
// its worker from a blob: URL. The site's Content-Security-Policy (firebase.json)
// allows neither, so OCR silently failed on the web (verified 2026-11-18 with
// docs/audit-tools/ocr-csp-check.js). Serving them same-origin also avoids
// loading third-party code. Runs before start/build (see package.json).
// Output is gitignored; it is regenerated from node_modules on every build.
//
// Also copies pdf.js's worker to public/pdf.worker.min.mjs (payslipParser.js
// points workerSrc there), so the worker always matches the installed
// pdfjs-dist instead of a copy that falls behind on upgrades.

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const outDir = path.join(root, 'public');
const files = [
  // pdf.js worker, legacy build like the library itself (older Safari)
  ['node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs', 'pdf.worker.min.mjs'],
  ['node_modules/tesseract.js/dist/worker.min.js', 'tesseract/worker.min.js'],
  // LSTM-only cores (tesseract.js 7 default engine): SIMD for modern devices, plain as fallback
  ['node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js', 'tesseract/tesseract-core-simd-lstm.wasm.js'],
  ['node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js', 'tesseract/tesseract-core-lstm.wasm.js'],
  // same model tesseract.js would fetch from the CDN for LSTM-only mode
  ['node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', 'tesseract/eng.traineddata.gz'],
];

fs.mkdirSync(path.join(outDir, 'tesseract'), { recursive: true });
let copied = 0;
for (const [from, to] of files) {
  const src = path.join(root, from);
  const dest = path.join(outDir, to);
  if (!fs.existsSync(src)) {
    console.error(`[copy-ocr-assets] missing ${from} — run npm install`);
    process.exit(1);
  }
  const srcStat = fs.statSync(src);
  if (fs.existsSync(dest) && fs.statSync(dest).size === srcStat.size) continue;
  fs.copyFileSync(src, dest);
  copied++;
}
console.log(`[copy-ocr-assets] public/tesseract and pdf.js worker ready (${copied} file(s) updated)`);
