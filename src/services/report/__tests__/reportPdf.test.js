/* eslint-disable global-require */
// jsdom has no TextEncoder, which jsPDF needs: set it before loading jsPDF.
const { TextEncoder, TextDecoder } = require('util');

global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
const i18n = require('../../../i18n').default;
const { sampleReport } = require('../__fixtures__/sampleReport');
const { createReportPdf } = require('../reportPdf');

const toBuffer = (blob) => new Promise((resolve) => {
  const reader = new FileReader();
  reader.onload = () => resolve(Buffer.from(reader.result));
  reader.readAsArrayBuffer(blob);
});

it.each(['es', 'en', 'fr'])('renders the report in %s', async (lng) => {
  const blob = createReportPdf(sampleReport(), { t: i18n.getFixedT(lng), locale: lng === 'en' ? 'en-AU' : lng, holderName: 'Sam Rivera', currency: 'AUD' });
  expect(blob.size).toBeGreaterThan(20000);
  if (process.env.REPORT_OUT && lng === 'es') require('fs').writeFileSync(process.env.REPORT_OUT, await toBuffer(blob));
});
