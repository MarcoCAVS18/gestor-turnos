// src/hooks/usePayslipPdf.js
// F-14: the PDF of one payslip for the view in Calculations, with the marks
// of what Orary read. Also the actions of that view: fix a number read wrong,
// and add the PDF when this device doesn't have it.
//   status: loading → ready | missing | error

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePremium } from '../contexts/PremiumContext';
import { loadPayslipFile, savePayslipFile } from '../services/payslipFiles';
import { locateMarks, readPayslipPdf } from '../services/payslipLocate';
import { parsePayslipClient } from '../services/payslipParser';
import { preparePayslipFile } from '../services/payslipImage';
import * as firebaseService from '../services/firebaseService';
import { downloadFile } from '../utils/downloadFile';
import logger from '../utils/logger';

const round2 = (n) => Math.round(n * 100) / 100;

// The last PDFs opened, so going back to a payslip (or the view mounting
// again) shows it at once. Old entries are closed when pushed out.
const OPEN_CACHE_SIZE = 3;
const openCache = new Map();
const remember = (key, value) => {
  openCache.delete(key);
  openCache.set(key, value);
  while (openCache.size > OPEN_CACHE_SIZE) {
    const [oldest, entry] = openCache.entries().next().value;
    openCache.delete(oldest);
    entry.pdf.destroy();
  }
};
const forget = (key) => {
  const entry = openCache.get(key);
  if (entry) entry.pdf.destroy();
  openCache.delete(key);
};

export function usePayslipPdf(payslip, payslips = []) {
  const { currentUser } = useAuth() || {};
  const { isPremium } = usePremium() || {};
  const uid = currentUser?.uid;
  const [state, setState] = useState({ status: 'loading', pdf: null, lines: [] });
  const [reloadKey, setReloadKey] = useState(0);
  const payslipId = payslip?.id;
  const fileSlot = payslip?.fileSlot;

  const saveSlot = useCallback(
    (id, slot) => firebaseService.updatePayslip(uid, id, { fileSlot: slot }),
    [uid]
  );

  useEffect(() => {
    let alive = true;
    const key = `${uid}/${payslipId}`;
    const cached = openCache.get(key);
    if (cached) {
      setState({ status: 'ready', ...cached });
      return () => { alive = false; };
    }
    setState({ status: 'loading', pdf: null, lines: [] });
    (async () => {
      const blob = await loadPayslipFile({ uid, payslip: { id: payslipId, fileSlot } });
      if (!alive) return;
      if (!blob) { setState({ status: 'missing', pdf: null, lines: [] }); return; }
      try {
        const { pdf, lines } = await readPayslipPdf(blob);
        // Kept even if this view is gone: it serves the next one
        remember(key, { pdf, lines });
        if (!alive) return;
        setState({ status: 'ready', pdf, lines });
      } catch (err) {
        logger.warn('usePayslipPdf: could not open the PDF', err);
        if (alive) setState({ status: 'error', pdf: null, lines: [] });
        return;
      }
      // Premium with the PDF only here (uploaded before subscribing, or on a
      // device that kept it): copy it to the cloud now
      if (isPremium && !Number.isInteger(fileSlot)) {
        savePayslipFile({ uid, payslip: { id: payslipId }, file: blob, isPremium, payslips, saveSlot });
      }
    })();
    return () => {
      alive = false;
    };
    // payslips only feeds the slot choice; it must not reopen the PDF
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, payslipId, fileSlot, isPremium, reloadKey, saveSlot]);

  // Worked out again whenever the payslip changes (after an edit)
  const marks = useMemo(
    () => (state.status === 'ready' ? locateMarks(state.lines, payslip) : []),
    [state, payslip]
  );

  /** Saves a corrected earnings row ({ hours, rate }) or total ({ gross } / { tax }). */
  const saveFix = useCallback(async (mark, values) => {
    if (!uid || !payslip) return;
    if (mark.kind === 'total') {
      await firebaseService.updatePayslip(uid, payslip.id, { [mark.field]: Number(values.value) });
      return;
    }
    const earnings = payslip.earnings.map((row, i) => {
      if (i !== mark.earningIndex) return row;
      const hours = Number(values.hours);
      const rate = Number(values.rate);
      return { ...row, hours, rate, amount: round2(hours * rate) };
    });
    const updates = { earnings };
    if (earnings[mark.earningIndex].kind === 'worked') {
      updates.hours = round2(earnings.filter((r) => r.kind === 'worked').reduce((s, r) => s + (Number(r.hours) || 0), 0));
    }
    await firebaseService.updatePayslip(uid, payslip.id, updates);
  }, [uid, payslip]);

  /**
   * Adds the PDF of this payslip from this device. Checks it is the same pay
   * period first. Resolves to null when done, or an error key.
   */
  const addFile = useCallback(async (picked) => {
    if (!uid || !payslip || !picked) return 'readError';
    const prepared = await preparePayslipFile(picked);
    if (prepared.problem) return prepared.problem;
    const { file } = prepared;
    const parsed = await parsePayslipClient(file).catch(() => null);
    if (!parsed?.success) return 'readError';
    const d = parsed.data;
    if (d.periodStart !== payslip.periodStart || d.periodEnd !== payslip.periodEnd) return 'wrongPeriod';
    await savePayslipFile({ uid, payslip, file, isPremium, payslips, saveSlot });
    forget(`${uid}/${payslip.id}`);
    if (!payslip.earnings && Array.isArray(d.earnings)) {
      await firebaseService.updatePayslip(uid, payslip.id, { earnings: d.earnings });
    }
    setReloadKey((k) => k + 1);
    return null;
  }, [uid, payslip, isPremium, payslips, saveSlot]);

  /**
   * Saves this payslip's file to the device (share sheet in the native app),
   * named after the original. Resolves to false when it isn't available.
   */
  const download = useCallback(async () => {
    if (!uid || !payslip) return false;
    const blob = await loadPayslipFile({ uid, payslip: { id: payslipId, fileSlot } });
    if (!blob) return false;
    // A photo was kept as a PDF: "slip.png" downloads as "slip.pdf"
    const base = String(payslip.fileName || '').replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]+/g, '-').trim()
      || `payslip-${payslip.periodEnd || payslipId}`;
    await downloadFile(new Blob([blob], { type: 'application/pdf' }), `${base}.pdf`);
    return true;
  }, [uid, payslip, payslipId, fileSlot]);

  return {
    status: state.status,
    pdf: state.pdf,
    marks,
    saveFix,
    addFile,
    download,
  };
}
