import { renderToStaticMarkup } from 'react-dom/server';
import i18n from '../../../i18n';
import { sampleReport } from '../../../services/report/__fixtures__/sampleReport';
import { createReportFormat } from '../../../services/report/format';
import ReportShareImage from '../ReportShareImage';

it('draws the period at a glance', () => {
  const report = sampleReport();
  const f = createReportFormat('es');
  const view = renderToStaticMarkup(
    <ReportShareImage report={report} t={i18n.getFixedT('es')} money={(n) => f.money(n)} number={(n) => f.num(n)} periodLabel={f.range(report.period.from, report.period.to)} />
  );
  expect(view).toContain('Sunrise Farm');
  expect(view).toContain('Mi trabajo');
  if (process.env.REPORT_SVG_OUT) require('fs').writeFileSync(process.env.REPORT_SVG_OUT, view); // eslint-disable-line global-require
});
