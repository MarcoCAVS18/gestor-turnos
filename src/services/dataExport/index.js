// src/services/dataExport/index.js
// "Download my data" (GDPR portability): everything the user has in Orary,
// read with their own session, as one JSON file or the shifts as CSV.
// Server-only data (calendar feed secret, rate limits) is not included.

import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import buildInfo from '../../generated/buildInfo.json';
import { toPlain, shiftsToCsv } from './format';

// Collections where each document carries the owner's userId
const OWNED_COLLECTIONS = ['works', 'shifts', 'payslips', 'liveSessions'];

const readOwned = async (name, uid) => {
  const snap = await getDocs(query(collection(db, name), where('userId', '==', uid)));
  return snap.docs.map((d) => ({ id: d.id, ...toPlain(d.data()) }));
};

const readDoc = async (path) => {
  try {
    const snap = await getDoc(doc(db, ...path));
    return snap.exists() ? toPlain(snap.data()) : null;
  } catch {
    return null; // e.g. no review written: nothing to export
  }
};

/** Every piece of the user's data, as plain JSON-ready objects. */
export const collectUserData = async (user) => {
  const uid = user.uid;
  const [profile, review, ...owned] = await Promise.all([
    readDoc(['users', uid]),
    readDoc(['feedback', uid]),
    ...OWNED_COLLECTIONS.map((name) => readOwned(name, uid)),
  ]);
  return {
    exportedAt: new Date().toISOString(),
    app: { name: 'Orary', version: buildInfo.version, url: 'https://orary.app' },
    account: {
      uid,
      email: user.email,
      displayName: user.displayName,
      emailVerified: user.emailVerified,
      signInMethods: (user.providerData || []).map((p) => p.providerId),
      createdAt: user.metadata?.creationTime ? new Date(user.metadata.creationTime).toISOString() : null,
    },
    profile,
    review,
    ...Object.fromEntries(OWNED_COLLECTIONS.map((name, i) => [name, owned[i]])),
  };
};

const stamp = () => new Date().toISOString().slice(0, 10);

/** { blob, filename } for the full JSON export. */
export const buildJsonExport = async (user) => {
  const data = await collectUserData(user);
  return {
    blob: new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    filename: `orary-data-${stamp()}.json`,
  };
};

/** { blob, filename } for the shifts CSV. */
export const buildShiftsCsvExport = async (user) => {
  const [works, shifts] = await Promise.all([readOwned('works', user.uid), readOwned('shifts', user.uid)]);
  return {
    blob: new Blob([shiftsToCsv(shifts, works)], { type: 'text/csv;charset=utf-8' }),
    filename: `orary-shifts-${stamp()}.csv`,
  };
};
