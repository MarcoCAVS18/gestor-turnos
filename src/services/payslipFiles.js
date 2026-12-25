// src/services/payslipFiles.js
// F-14: where a payslip's PDF lives, so Calculations can show it.
//   - Everyone: on this device (IndexedDB), keyed by user and payslip.
//   - Premium: also in Storage, payslip-files/{uid}/{slot}.pdf, slot 0–51.
//     The payslip doc keeps its `fileSlot`. storage.rules enforce the cap,
//     the owner, the size and Premium; this file only picks a free slot.
// Reads try the device first; a cloud copy is downloaded once and kept here.

import { ref, uploadBytes, getBlob, deleteObject, listAll } from 'firebase/storage';
import { storage } from './firebase';
import logger from '../utils/logger';

export const CLOUD_SLOTS = 52;
export const MAX_CLOUD_BYTES = 2 * 1024 * 1024;
const CLOUD_READ_TIMEOUT = 12000;
// A cloud copy that didn't come down isn't asked for again for a minute, so
// opening the view again doesn't mean another wait
const CLOUD_RETRY_AFTER = 60000;
const failedReads = new Map();

// ---------- device (IndexedDB) ----------
const DB_NAME = 'orary-payslip-files';
const STORE = 'files';

const openDb = () =>
  new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('no-indexeddb')); return; }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const tx = async (mode, run) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const result = run(t.objectStore(STORE));
    t.oncomplete = () => { db.close(); resolve(result?.result); };
    t.onerror = () => { db.close(); reject(t.error); };
  });
};

const localKey = (uid, payslipId) => `${uid}/${payslipId}`;
// Stored as bytes, not as the Blob/File itself: WebKit (Safari, and the iOS
// app's WKWebView) fails to put a Blob into IndexedDB ("Error preparing
// Blob/File data"), so on iPhone the device copy was never saved. Copies
// saved as a Blob before this change still read back as they are.
export const toStored = async (blob) => ({ bytes: await blob.arrayBuffer(), type: blob.type || 'application/pdf', name: blob.name || null });
export const fromStored = (value) => {
  if (!value || typeof Blob === 'undefined' || value instanceof Blob) return value || null;
  if (!value.bytes) return null;
  return value.name && typeof File !== 'undefined'
    ? new File([value.bytes], value.name, { type: value.type })
    : new Blob([value.bytes], { type: value.type });
};
const putLocal = async (uid, id, blob) => {
  const stored = await toStored(blob); // read before the transaction: it closes on an await
  return tx('readwrite', (s) => s.put(stored, localKey(uid, id)));
};
const getLocal = async (uid, id) => fromStored(await tx('readonly', (s) => s.get(localKey(uid, id))));
const deleteLocal = (uid, id) => tx('readwrite', (s) => s.delete(localKey(uid, id)));
const clearLocal = (uid) =>
  tx('readwrite', (s) => s.delete(IDBKeyRange.bound(`${uid}/`, `${uid}/￿`)));

// ---------- cloud (Premium) ----------
const cloudRef = (uid, slot) => ref(storage, `payslip-files/${uid}/${slot}.pdf`);

// Slots handed out in this session. A slot stays here once used (the payslip
// doc may not show its fileSlot yet), so two PDFs never get the same one;
// it is freed when the upload fails or the file is deleted.
const reserved = new Set();

/**
 * First free cloud slot, or the payslip's own when it already has one.
 * @returns {number|null} null when all 52 are taken
 */
export function pickSlot(payslips, payslip) {
  if (Number.isInteger(payslip?.fileSlot)) return payslip.fileSlot;
  const used = new Set(payslips.map((p) => p.fileSlot).filter(Number.isInteger));
  for (let slot = 0; slot < CLOUD_SLOTS; slot++) {
    if (!used.has(slot) && !reserved.has(slot)) return slot;
  }
  return null;
}

// Uploads in progress by payslip: asking again while one runs returns it
const pending = new Map();

function saveToCloud(args) {
  const key = args.payslip.id;
  if (!pending.has(key)) {
    pending.set(key, uploadToSlot(args).finally(() => pending.delete(key)));
  }
  return pending.get(key);
}

async function uploadToSlot({ uid, payslip, file, payslips, saveSlot }) {
  if (file.size > MAX_CLOUD_BYTES - 1) return { status: 'tooBig' };
  const slot = pickSlot(payslips, payslip);
  if (slot === null) return { status: 'full' };
  const isNew = !reserved.has(slot) && payslip.fileSlot !== slot;
  reserved.add(slot);
  try {
    await uploadBytes(cloudRef(uid, slot), file, { contentType: 'application/pdf' });
    if (payslip.fileSlot !== slot) await saveSlot(payslip.id, slot);
    return { status: 'saved', slot };
  } catch (err) {
    logger.warn('payslipFiles: cloud save failed', err);
    if (isNew) reserved.delete(slot);
    return { status: 'failed' };
  }
}

/**
 * Keeps a payslip's PDF: on the device (awaited), and in the cloud with
 * Premium, in the background so nobody waits on the network.
 * @param {{ uid, payslip: { id, fileSlot? }, file: Blob, isPremium: boolean,
 *   payslips: Array, saveSlot: (id, slot) => Promise }} args
 * @returns {Promise<{ device: boolean, cloud: Promise<{ status: 'saved'|'free'|'full'|'tooBig'|'failed', slot?: number }> }>}
 */
export async function savePayslipFile({ uid, payslip, file, isPremium, payslips, saveSlot }) {
  const free = Promise.resolve({ status: 'free' });
  if (!uid || !payslip?.id || !file) return { device: false, cloud: free };
  let device = false;
  try {
    await putLocal(uid, payslip.id, file);
    device = true;
  } catch (err) {
    logger.warn('payslipFiles: device save failed', err);
  }
  const cloud = isPremium ? saveToCloud({ uid, payslip, file, payslips, saveSlot }) : free;
  return { device, cloud };
}

/**
 * The PDF of a payslip: from the device, else its cloud copy (then kept on
 * the device). null when there is none.
 */
export async function loadPayslipFile({ uid, payslip }) {
  if (!uid || !payslip?.id) return null;
  try {
    const local = await getLocal(uid, payslip.id);
    if (local) return local;
  } catch (err) {
    logger.warn('payslipFiles: device read failed', err);
  }
  if (!Number.isInteger(payslip.fileSlot)) return null;
  const readKey = `${uid}/${payslip.fileSlot}`;
  if (Date.now() - (failedReads.get(readKey) || 0) < CLOUD_RETRY_AFTER) return null;
  try {
    // The SDK retries for minutes on a bad connection: past 12 s, show the
    // "add the PDF" view instead of a spinner
    const blob = await Promise.race([
      getBlob(cloudRef(uid, payslip.fileSlot)),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), CLOUD_READ_TIMEOUT)),
    ]);
    putLocal(uid, payslip.id, blob).catch(() => {});
    return blob;
  } catch (err) {
    logger.warn('payslipFiles: cloud read failed', err);
    failedReads.set(readKey, Date.now());
    return null;
  }
}

/** Deletes a payslip's PDF from the device and the cloud. */
export async function removePayslipFile({ uid, payslip }) {
  if (!uid || !payslip?.id) return;
  await deleteLocal(uid, payslip.id).catch(() => {});
  if (Number.isInteger(payslip.fileSlot)) {
    reserved.delete(payslip.fileSlot);
    await deleteObject(cloudRef(uid, payslip.fileSlot)).catch((err) => {
      if (err?.code !== 'storage/object-not-found') logger.warn('payslipFiles: cloud delete failed', err);
    });
  }
}

/** Every PDF of the user, device and cloud ("clear everything", delete account). */
export async function clearPayslipFiles(uid) {
  if (!uid) return;
  await clearLocal(uid).catch(() => {});
  try {
    const { items } = await listAll(ref(storage, `payslip-files/${uid}`));
    await Promise.all(items.map((item) => deleteObject(item).catch(() => {})));
    reserved.clear();
  } catch (err) {
    logger.warn('payslipFiles: cloud clear failed', err);
  }
}
