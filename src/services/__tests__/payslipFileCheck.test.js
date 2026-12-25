// The upload takes PDFs and photos by their bytes, never by name or type.
import { sniffKind, checkPayslipFile, sortPayslipFiles, MAX_PDF_BYTES, MAX_FILES_PER_UPLOAD } from '../payslipFileCheck';

const bytes = (...b) => new Uint8Array(b);
const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPG = [0xff, 0xd8, 0xff, 0xe0];
const MP4 = [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x6d, 0x70, 0x34, 0x32];

const file = (head, name, type, size = 1000) => {
  const body = new Uint8Array(size);
  body.set(head);
  return new File([body], name, { type });
};

test('sniffKind reads the signature', () => {
  expect(sniffKind(bytes(...PDF))).toBe('pdf');
  expect(sniffKind(bytes(...PNG))).toBe('png');
  expect(sniffKind(bytes(...JPG))).toBe('jpeg');
  expect(sniffKind(bytes(...MP4))).toBeNull();
  expect(sniffKind(bytes(0x25))).toBeNull();
});

test('a video renamed to .pdf with a PDF type is turned away', async () => {
  expect(await checkPayslipFile(file(MP4, 'payslip.pdf', 'application/pdf'))).toEqual({ ok: false, reason: 'type' });
});

test('a real PDF or photo passes, whatever its name says', async () => {
  expect(await checkPayslipFile(file(PDF, 'scan', ''))).toEqual({ ok: true, kind: 'pdf' });
  expect(await checkPayslipFile(file(PNG, 'IMG_1.png', 'image/png'))).toEqual({ ok: true, kind: 'png' });
});

test('size and empty limits', async () => {
  expect(await checkPayslipFile(file(PDF, 'big.pdf', 'application/pdf', MAX_PDF_BYTES + 1))).toEqual({ ok: false, reason: 'size' });
  expect(await checkPayslipFile(new File([], 'empty.pdf'))).toEqual({ ok: false, reason: 'empty' });
});

test('sortPayslipFiles splits accepted and rejected, and caps the batch', async () => {
  const many = Array.from({ length: MAX_FILES_PER_UPLOAD + 1 }, (_, i) => file(PDF, `${i}.pdf`, 'application/pdf'));
  const { accepted, rejected } = await sortPayslipFiles([file(MP4, 'clip.mp4', 'video/mp4'), ...many]);
  expect(accepted).toHaveLength(MAX_FILES_PER_UPLOAD - 1);
  expect(rejected.map((r) => r.reason)).toEqual(['type', 'count', 'count']);
});
