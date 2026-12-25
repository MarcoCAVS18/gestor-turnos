// e2e/fixtures/make-payslip.cjs — writes sample-payslip.pdf, an invented
// payslip (no real person or employer) made with jsPDF, the same library the
// app uses for its reports. The e2e test uploads it so pdf.js reads a real PDF.
//   node e2e/fixtures/make-payslip.cjs
const { jsPDF } = require('jspdf');
const path = require('path');

const doc = new jsPDF({ unit: 'pt', format: 'a4' });
let y = 60;
const row = (cells) => { cells.forEach(([text, x]) => doc.text(String(text), x, y)); y += 18; };
doc.setFontSize(14); row([['PAYSLIP', 40]]);
doc.setFontSize(10);
row([['Employer: Sample Cafe Pty Ltd', 40], ['ABN 00 000 000 000', 350]]);
row([['Employee: Test Worker', 40], ['Employee ID 0001', 350]]);
row([['Pay Period: 01/12/2026 - 14/12/2026', 40], ['Pay Date: 16/12/2026', 350]]);
y += 10;
row([['Description', 40], ['Hours', 220], ['Rate', 300], ['Amount', 420]]);
row([['Ordinary Hours', 40], ['38.00', 220], ['30.00', 300], ['1,140.00', 420]]);
row([['Saturday', 40], ['8.00', 220], ['37.50', 300], ['300.00', 420]]);
y += 10;
row([['Gross Pay', 40], ['1,440.00', 420]]);
row([['PAYG Tax', 40], ['210.00', 420]]);
row([['Net Pay', 40], ['1,230.00', 420]]);
row([['Superannuation (12%)', 40], ['172.80', 420]]);
doc.save(path.join(__dirname, 'sample-payslip.pdf'));
console.log('wrote e2e/fixtures/sample-payslip.pdf');
