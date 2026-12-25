// src/components/stats/PayslipCalculations/PayslipPdfView.jsx
// F-14: the payslip PDF beside the pay check, with what Orary read marked on
// it, so the user sees where each number comes from and fixes it right there.
//   - pink band: a row compared with the shifts (work, penalties)
//   - grey band: a row on the payslip that isn't compared (leave, allowances)
//   - pink outline: gross, tax, net
// Tapping a mark opens its numbers above the page to correct them. Without
// the PDF on this device: what Orary read, and a button to add the PDF.

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, Upload, Download } from 'lucide-react';
import Card from '../../ui/Card';
import Button from '../../ui/Button';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { usePayslipPdf } from '../../../hooks/usePayslipPdf';
import { PAYSLIP_ACCEPT } from '../../../services/payslipFileCheck';

const COMPARED = new Set(['worked', 'penalty']);
const MAX_PAGES = 3;
const MIN_TAP = 14;

const markStyle = (mark, colors, selected) => {
  if (mark.kind === 'total') {
    return { border: `2px solid ${colors.primary}`, backgroundColor: selected ? colors.transparent20 : 'transparent' };
  }
  const compared = COMPARED.has(mark.kind);
  return {
    backgroundColor: compared ? (selected ? colors.transparent20 : colors.transparent10) : 'rgba(156, 163, 175, 0.18)',
    borderBottom: `2px solid ${compared ? colors.primary : '#9CA3AF'}`,
    outline: selected ? `2px solid ${compared ? colors.primary : '#6B7280'}` : 'none',
  };
};

// One page drawn to a canvas at the container's width, marks on top
const PdfPage = ({ pdf, pageNumber, width, marks, selectedId, onSelect, markLabel }) => {
  const colors = useThemeColors();
  const canvasRef = useRef(null);
  const [viewport, setViewport] = useState(null);

  useEffect(() => {
    if (!pdf || !width) return undefined;
    let task = null;
    let alive = true;
    (async () => {
      const page = await pdf.getPage(pageNumber);
      const vp = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
      const canvas = canvasRef.current;
      if (!alive || !canvas) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(vp.width * dpr);
      canvas.height = Math.floor(vp.height * dpr);
      canvas.style.width = `${vp.width}px`;
      canvas.style.height = `${vp.height}px`;
      task = page.render({ canvasContext: canvas.getContext('2d'), viewport: vp, transform: [dpr, 0, 0, dpr, 0, 0] });
      await task.promise.catch(() => {});
      if (alive) setViewport(vp);
    })();
    return () => {
      alive = false;
      if (task) task.cancel();
    };
  }, [pdf, pageNumber, width]);

  return (
    <div className="relative bg-white rounded-lg shadow-sm ring-1 ring-gray-200 dark:ring-slate-700 overflow-hidden">
      <canvas ref={canvasRef} className="block" />
      {viewport && marks.map((mark) => {
        const [x1, y1, x2, y2] = viewport.convertToViewportRectangle([mark.box.x, mark.box.y, mark.box.x + mark.box.w, mark.box.y + mark.box.h]);
        // Small print: keep every mark at least MIN_TAP px tall to hit it
        const h = Math.abs(y2 - y1);
        const tall = Math.max(h, MIN_TAP);
        return (
          <button
            key={mark.id}
            type="button"
            onClick={() => onSelect(mark.id === selectedId ? null : mark.id)}
            aria-label={markLabel(mark)}
            aria-pressed={mark.id === selectedId}
            className="absolute rounded-sm cursor-pointer mix-blend-multiply"
            style={{
              left: Math.min(x1, x2),
              top: Math.min(y1, y2) - (tall - h) / 2,
              width: Math.abs(x2 - x1),
              height: tall,
              ...markStyle(mark, colors, mark.id === selectedId),
            }}
          />
        );
      })}
    </div>
  );
};

const NumberField = ({ id, label, value, onChange }) => (
  <label htmlFor={id} className="block min-w-0">
    <span className="block text-xs text-gray-500 dark:text-slate-400 mb-1">{label}</span>
    <input
      id={id}
      type="number"
      inputMode="decimal"
      step="any"
      min="0"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="block w-full px-2.5 py-1.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white tabular-nums"
    />
  </label>
);

// The numbers behind the selected mark, editable when they belong to the payslip
const MarkEditor = ({ mark, payslip, formatMoney, onSave, onClose }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const saved = mark.earningIndex !== null && mark.earningIndex !== undefined ? payslip.earnings?.[mark.earningIndex] : null;
  const row = saved || mark.row;
  const [values, setValues] = useState(() => (mark.kind === 'total'
    ? { value: mark.field === 'net' ? '' : String(payslip[mark.field] ?? '') }
    : { hours: String(row?.hours ?? ''), rate: String(row?.rate ?? '') }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  const editable = mark.kind === 'total' ? mark.field !== 'net' : Boolean(saved);
  const set = (key) => (v) => setValues((prev) => ({ ...prev, [key]: v }));
  const valid = mark.kind === 'total'
    ? Number(values.value) > 0
    : Number(values.hours) > 0 && Number(values.rate) > 0;

  const save = async () => {
    setSaving(true);
    setError(false);
    try {
      await onSave(mark, values);
      onClose();
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  const title = mark.kind === 'total' ? t(`payslipPdf.${mark.field}`) : row?.description;
  return (
    <div className="rounded-xl border p-3 space-y-3" style={{ borderColor: colors.primary }}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{title}</p>
        {mark.kind !== 'total' && (
          <p className="text-xs text-gray-500 dark:text-slate-400 shrink-0">
            {t(COMPARED.has(mark.kind) ? 'payslipPdf.legend.compared' : 'payslipPdf.legend.notCompared')}
          </p>
        )}
      </div>

      {!editable && (
        <p className="text-sm text-gray-700 dark:text-slate-200 tabular-nums">
          {mark.kind === 'total'
            ? `${t('payslipPdf.netIs')} ${formatMoney((Number(payslip.gross) || 0) - (Number(payslip.tax) || 0))}`
            : `${row?.hours ?? '—'} × ${row?.rate ?? '—'} = ${formatMoney(row?.amount || 0)}`}
        </p>
      )}

      {editable && mark.kind === 'total' && (
        <NumberField id={`fix-${mark.id}`} label={t('payslipPdf.amount')} value={values.value} onChange={set('value')} />
      )}
      {editable && mark.kind !== 'total' && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <NumberField id={`fix-${mark.id}-hours`} label={t('payslipPdf.hours')} value={values.hours} onChange={set('hours')} />
            <NumberField id={`fix-${mark.id}-rate`} label={t('payslipPdf.rate')} value={values.rate} onChange={set('rate')} />
          </div>
          <p className="text-sm text-gray-700 dark:text-slate-200 tabular-nums">
            {t('payslipPdf.amount')}: <span className="font-semibold">{formatMoney((Number(values.hours) || 0) * (Number(values.rate) || 0))}</span>
          </p>
        </>
      )}

      {error && <p className="text-xs text-orange-600 dark:text-orange-400" role="alert">{t('payslipPdf.saveError')}</p>}

      <div className="flex gap-2">
        {editable && (
          <Button size="sm" themeColor={colors.primary} onClick={save} loading={saving} disabled={!valid}>
            {t('payslipPdf.save')}
          </Button>
        )}
        <Button size="sm" variant="outline" themeColor={colors.primary} onClick={onClose}>
          {t('payslipPdf.close')}
        </Button>
      </div>
    </div>
  );
};

// No PDF on this device: what Orary read, and the way to add the PDF
const ReadSummary = ({ payslip, formatMoney, onAdd }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const rows = Array.isArray(payslip.earnings) ? payslip.earnings : [];

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError(null);
    const problem = await onAdd(file).catch(() => 'readError');
    setBusy(false);
    if (problem) setError(problem);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 dark:text-slate-300">{t('payslipPdf.missingBody')}</p>
      <input ref={inputRef} type="file" accept={PAYSLIP_ACCEPT} className="hidden" onChange={pick} />
      <Button themeColor={colors.primary} icon={Upload} iconPosition="left" onClick={() => inputRef.current?.click()} loading={busy} className="w-full">
        {t('payslipPdf.upload')}
      </Button>
      {error && <p className="text-xs text-orange-600 dark:text-orange-400" role="alert">{t(`payslipPdf.${error}`)}</p>}

      <div>
        <p className="text-xs font-medium text-gray-500 dark:text-slate-400">{t('payslipPdf.missingTitle')}</p>
        <ul className="mt-2 space-y-1.5">
          {rows.map((r, i) => (
            <li key={`${r.description}-${i}`} className="flex justify-between gap-3 text-sm">
              <span className="min-w-0 truncate text-gray-700 dark:text-slate-200">{r.description}</span>
              <span className="shrink-0 tabular-nums text-gray-900 dark:text-white">{formatMoney(r.amount)}</span>
            </li>
          ))}
          {['gross', 'tax'].map((field) => (
            <li key={field} className="flex justify-between gap-3 text-sm font-semibold border-t border-gray-100 dark:border-slate-800 pt-1.5">
              <span className="text-gray-700 dark:text-slate-200">{t(`payslipPdf.${field}`)}</span>
              <span className="tabular-nums text-gray-900 dark:text-white">{formatMoney(Number(payslip[field]) || 0)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const PayslipPdfView = ({ payslip, payslips, formatMoney, className = '' }) => {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const view = usePayslipPdf(payslip, payslips);
  const boxRef = useRef(null);
  const [width, setWidth] = useState(0);
  const [selectedId, setSelectedId] = useState(null);

  // Pages follow the column's width
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return undefined;
    setWidth(el.clientWidth);
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [view.status]);

  useEffect(() => setSelectedId(null), [payslip?.id]);

  const [downloading, setDownloading] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const handleDownload = async () => {
    setDownloading(true);
    setDownloadFailed(false);
    try {
      if (!(await view.download())) setDownloadFailed(true);
    } catch {
      setDownloadFailed(true);
    } finally {
      setDownloading(false);
    }
  };

  if (!payslip) return null;
  const selected = view.marks.find((m) => m.id === selectedId) || null;
  const pages = view.pdf ? Math.min(view.pdf.numPages, MAX_PAGES) : 0;
  const markLabel = (m) => (m.kind === 'total' ? t(`payslipPdf.${m.field}`) : m.row?.description || '');

  return (
    <Card variant="transparent" padding="none" className={`space-y-3 ${className}`}>
      <div className="flex items-center gap-2">
        <FileText size={16} style={{ color: colors.primary }} className="shrink-0" />
        <p className="text-sm font-semibold text-gray-900 dark:text-white flex-1 min-w-0">{t('payslipPdf.title')}</p>
        {view.status === 'ready' && (
          <Button size="sm" variant="outline" themeColor={colors.primary} icon={Download} iconPosition="left" onClick={handleDownload} loading={downloading}>
            {t('payslipPdf.download')}
          </Button>
        )}
      </div>
      {downloadFailed && <p className="text-xs text-orange-600 dark:text-orange-400" role="alert">{t('payslipPdf.downloadError')}</p>}

      {view.status === 'loading' && <p className="text-sm text-gray-500 dark:text-slate-400">{t('payslipPdf.loading')}</p>}
      {(view.status === 'missing' || view.status === 'error') && (
        <ReadSummary payslip={payslip} formatMoney={formatMoney} onAdd={view.addFile} />
      )}

      {view.status === 'ready' && (
        <>
          <p className="text-xs text-gray-500 dark:text-slate-400">{t('payslipPdf.tapHint')}</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600 dark:text-slate-300" aria-label={t('payslipPdf.legend.title')}>
            <li className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: colors.transparent20, borderBottom: `2px solid ${colors.primary}` }} />
              {t('payslipPdf.legend.compared')}
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: 'rgba(156, 163, 175, 0.3)', borderBottom: '2px solid #9CA3AF' }} />
              {t('payslipPdf.legend.notCompared')}
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm" style={{ border: `2px solid ${colors.primary}` }} />
              {t('payslipPdf.legend.totals')}
            </li>
          </ul>

          {selected && (
            <MarkEditor
              key={selected.id}
              mark={selected}
              payslip={payslip}
              formatMoney={formatMoney}
              onSave={view.saveFix}
              onClose={() => setSelectedId(null)}
            />
          )}
        </>
      )}

      <div ref={boxRef} className="space-y-3">
        {view.status === 'ready' && width > 0 && Array.from({ length: pages }, (_, i) => (
          <PdfPage
            key={i + 1}
            pdf={view.pdf}
            pageNumber={i + 1}
            width={width}
            marks={view.marks.filter((m) => m.page === i + 1)}
            selectedId={selectedId}
            onSelect={setSelectedId}
            markLabel={markLabel}
          />
        ))}
      </div>

    </Card>
  );
};

export default PayslipPdfView;
