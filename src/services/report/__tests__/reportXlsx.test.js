/* eslint-disable global-require */
import * as XLSX from 'xlsx-js-style';
import i18n from '../../../i18n';
import { sampleReport } from '../__fixtures__/sampleReport';
import { createReportXlsx } from '../reportXlsx';

const toBuffer = (blob) => new Promise((resolve) => {
  const reader = new FileReader();
  reader.onload = () => resolve(Buffer.from(reader.result));
  reader.readAsArrayBuffer(blob);
});

it('writes a workbook with real numbers, dates and totals', async () => {
  const report = sampleReport();
  const blob = createReportXlsx(report, { t: i18n.getFixedT('es'), locale: 'es', holderName: 'Sam Rivera', currency: 'AUD' });
  const buffer = await toBuffer(blob);
  if (process.env.REPORT_XLSX_OUT) require('fs').writeFileSync(process.env.REPORT_XLSX_OUT, buffer);

  const wb = XLSX.read(buffer, { type: 'buffer' });
  expect(wb.SheetNames).toEqual(['Resumen', 'Turnos', 'Por trabajo', 'Por tarifa', 'Por semana', 'Por mes', 'Por día', 'Delivery', 'Payslips']);
  const shifts = wb.Sheets.Turnos;
  expect(shifts.A2).toMatchObject({ t: 'n', v: 46266 }); // 2026-09-01 as an Excel date
  expect(shifts.H2).toMatchObject({ t: 'n', v: 8 });
  const totalRow = report.shifts.length + 2;
  expect(shifts[`H${totalRow}`]).toMatchObject({ f: `SUBTOTAL(9,H2:H${totalRow - 1})`, v: report.summary.hours });
  expect(shifts['!autofilter']).toBeDefined();
});
