/* eslint-disable global-require */
// jsdom has no TextEncoder, which jsPDF needs: set it before loading jsPDF.
const { TextEncoder, TextDecoder } = require('util');

global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
const { buildVisaDossier } = require('../buildDossier');
const { renderVisaDossierPdf } = require('../dossierPdf');

const hours = () => 8;
const works = [
  { id: 'farm', type: 'regular', name: 'Sunrise Farm', australia88Eligible: true, australia88Postcode: '4870', australia88Industry: 'plantAnimal', australia88Abn: '51824753556', australia88BusinessName: 'Sunrise Farms Pty Ltd' },
  { id: 'pack', type: 'regular', name: 'Packing shed with a very long trading name', australia88Eligible: true },
];
const shifts = [];
for (let d = 0; d < 120; d += 1) {
  const date = new Date(2026, 6, 6 + d);
  if (date.getDay() === 0 || date.getDay() === 6) continue;
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  shifts.push({ type: 'regular', workId: d % 9 === 0 ? 'pack' : 'farm', startDate: key, startTime: '07:00', endTime: '15:00' });
}

it('renders a multi-page PDF', async () => {
  const dossier = buildVisaDossier({
    shifts, works, payslips: [{ employer: 'Sunrise Farms Pty Ltd', periodStart: '2026-07-06', periodEnd: '2026-07-12', hours: 40, gross: 1240.5 }],
    year: 1, goal: 120, manualDays: 2, subclass: '417', getShiftHours: hours, now: new Date('2026-12-20T12:00:00'),
  });
  // eslint-disable-next-line testing-library/render-result-naming-convention -- jsPDF renderer, not a React render
  const blob = renderVisaDossierPdf(dossier, { holderName: 'Sam Rivera' });
  expect(blob.size).toBeGreaterThan(5000);
  if (process.env.DOSSIER_OUT) {
    const fs = require('fs');
    const buffer = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsArrayBuffer(blob);
    });
    fs.writeFileSync(process.env.DOSSIER_OUT, Buffer.from(buffer));
  }
});
