// src/services/firebaseService.js
// Firebase Service - Core database operations

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  getDocs,
  where,
  writeBatch,
  serverTimestamp,
  limit,
  getCountFromServer,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from './firebase';
import logger from '../utils/logger';
import { addDaysToDateKey } from '../utils/time';
import { shiftCrossesMidnight, resolveShiftEndDate, normalizeShiftDates } from '../utils/shiftUtils';

// ============================================================================
// COLLECTION REFERENCES
// ============================================================================

const getCollections = () => {
  return {
    usersRef: collection(db, 'users'),
    worksRef: collection(db, 'works'),
    shiftsRef: collection(db, 'shifts'),
    statsRef: collection(db, 'stats'),
    feedbackRef: collection(db, 'feedback'),
    payslipsRef: collection(db, 'payslips'),
  };
};

const getUserDocRef = (userUid) => {
  return doc(db, 'users', userUid);
};

// ============================================================================
// SUBSCRIPTION HELPERS
// ============================================================================

// Max shifts loaded per type. Older shifts are not loaded beyond this; the UI
// says so when it is reached (DATA-1). Raised from 500 on 2026-11-18.
export const SHIFTS_QUERY_LIMIT = 3000;

// With the persistent cache a write is applied locally at once and synced when
// the device is back online, but its promise only resolves when the server
// acknowledges it. Awaiting that without signal would leave forms spinning, so
// offline (or after a short wait) the caller moves on and the write completes
// in the background. Errors are still logged.
const OFFLINE_ACK_WAIT_MS = 4000;
const commitWrite = (writePromise) => {
  writePromise.catch((err) => logger.error('Firestore write failed:', err));
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve();
  return Promise.race([writePromise, new Promise((resolve) => setTimeout(resolve, OFFLINE_ACK_WAIT_MS))]);
};

// Generic subscription helper that accepts any state setter name
const createIncrementalSubscription = (query, stateSetter, errorCallback, sortComparator, dataTransform = (d) => d, onSize = null) => {
  return onSnapshot(query, (snapshot) => {
    if (onSize) onSize(snapshot.size);
    stateSetter((currentData) => {
      let updatedData = [...(currentData || [])];
      snapshot.docChanges().forEach((change) => {
        const docData = dataTransform({ id: change.doc.id, ...change.doc.data() });
        const index = updatedData.findIndex((t) => t.id === docData.id);

        if (change.type === 'added') {
          if (index === -1) updatedData.push(docData);
        } else if (change.type === 'modified') {
          if (index !== -1) updatedData[index] = docData;
        } else if (change.type === 'removed') {
          updatedData = updatedData.filter((t) => t.id !== change.doc.id);
        }
      });
      return updatedData.sort(sortComparator);
    });
  }, (err) => errorCallback('Error loading data: ' + err.message));
};

// ============================================================================
// USER & SETTINGS
// ============================================================================

// detectedLanguage: the browser language i18next picked (en/es/fr). Saved as
// settings.language when the user doc has none, so the app and announcement
// emails use the user's real language instead of defaulting to English.
export const ensureUserDocument = async (user, detectedLanguage = 'en') => {
  if (!user) return null;

  const userDocRef = getUserDocRef(user.uid);
  const userDocSnapshot = await getDoc(userDocRef);

  const defaultSettings = {
    primaryColor: '#EC4899',
    language: detectedLanguage,
    defaultDiscount: 15,
    taxesPerWork: {},
    weeklyHoursGoal: null,
    deliveryEnabled: false,
    smokoEnabled: false,
    smokoMinutes: 30,
    dailyReminderEnabled: false,
    dailyReminderTime: '19:00',
    themeMode: 'light', // 'light' or 'dark' (dark is premium only)
    shiftRanges: {
      dayStart: 6,
      dayEnd: 14,
      afternoonStart: 14,
      afternoonEnd: 20,
      nightStart: 20,
    },
    holidayCountry: null,
    holidayRegion: null,
    useAutoHolidays: false,
    australia88VisaYear: 1,
    australia88ManualDays: 0,
    australia88Year2StartDate: null,
    australia88SecondVisaRule: 'new',
    emailAnnouncements: true,
    australia88Subclass: null,
    currencyCode: null,
  };

  if (userDocSnapshot.exists()) {
    const userData = userDocSnapshot.data();
    if (!userData.settings?.language) {
      // Best effort: a failed backfill must not block loading the settings.
      await updateDoc(userDocRef, { 'settings.language': detectedLanguage }).catch(() => {});
    }
    return { ...defaultSettings, ...(userData.settings || {}) };
  } else {
    const defaultUserData = {
      email: user.email,
      displayName: user.displayName || 'User',
      createdAt: new Date(),
      settings: defaultSettings,
    };
    await setDoc(userDocRef, defaultUserData);
    return defaultSettings;
  }
};

export const savePreferences = async (userUid, preferences) => {
  const userDocRef = getUserDocRef(userUid);
  const updatedData = { updatedAt: new Date() };

  const prefMap = {
    primaryColor: 'settings.primaryColor',
    language: 'settings.language',
    defaultDiscount: 'settings.defaultDiscount',
    taxesPerWork: 'settings.taxesPerWork',
    shiftRanges: 'settings.shiftRanges',
    deliveryEnabled: 'settings.deliveryEnabled',
    weeklyHoursGoal: 'settings.weeklyHoursGoal',
    smokoEnabled: 'settings.smokoEnabled',
    smokoMinutes: 'settings.smokoMinutes',
    dailyReminderEnabled: 'settings.dailyReminderEnabled',
    dailyReminderTime: 'settings.dailyReminderTime',
    themeMode: 'settings.themeMode',
    holidayCountry: 'settings.holidayCountry',
    holidayRegion: 'settings.holidayRegion',
    useAutoHolidays: 'settings.useAutoHolidays',
    australia88VisaYear: 'settings.australia88VisaYear',
    australia88ManualDays: 'settings.australia88ManualDays',
    australia88Year2StartDate: 'settings.australia88Year2StartDate',
    australia88SecondVisaRule: 'settings.australia88SecondVisaRule',
    emailAnnouncements: 'settings.emailAnnouncements',
    australia88Subclass: 'settings.australia88Subclass',
    currencyCode: 'settings.currencyCode',
  };

  for (const key in preferences) {
    if (Object.prototype.hasOwnProperty.call(prefMap, key)) {
      updatedData[prefMap[key]] = preferences[key];
    }
  }

  if (Object.keys(updatedData).length > 1) {
    await updateDoc(userDocRef, updatedData);
  }
};

export const updateWeeklyHoursGoal = (userUid, newGoal) => {
  const userDocRef = getUserDocRef(userUid);
  return updateDoc(userDocRef, {
    'settings.weeklyHoursGoal': newGoal,
    updatedAt: new Date()
  });
};

// ============================================================================
// DATA SUBSCRIPTIONS (NEW STRUCTURE)
// ============================================================================

export const subscribeToNormalData = (userUid, { setWorks, setShifts, setError, setShiftsLimitReached }) => {
  const { worksRef, shiftsRef } = getCollections();

  if (!userUid) return () => {};

  const unsubscribes = [];

  const worksQuery = query(worksRef, where('userId', '==', userUid), where('type', '==', 'regular'), orderBy('name', 'asc'), limit(100));
  unsubscribes.push(
    createIncrementalSubscription(
      worksQuery,
      setWorks,
      (error) => setError(error),
      (a, b) => a.name.localeCompare(b.name)
    )
  );

  const shiftsQuery = query(shiftsRef, where('userId', '==', userUid), where('type', '==', 'regular'), orderBy('date', 'desc'), limit(SHIFTS_QUERY_LIMIT));
  unsubscribes.push(
    createIncrementalSubscription(
      shiftsQuery,
      setShifts,
      (error) => setError(error),
      (a, b) => new Date(b.date) - new Date(a.date),
      normalizeShiftDates,
      (size) => {
        const reached = size >= SHIFTS_QUERY_LIMIT;
        if (reached) logger.warn(`Shift query hit its ${SHIFTS_QUERY_LIMIT}-document limit; older shifts are not loaded`);
        setShiftsLimitReached?.(reached);
      }
    )
  );

  return () => unsubscribes.forEach(unsub => unsub());
};

export const subscribeToDeliveryData = (userUid, { setDeliveryWork, setDeliveryShifts, setError }) => {
  const { worksRef, shiftsRef } = getCollections();

  if (!userUid) return () => {};

  const unsubscribes = [];

  const deliveryWorksQuery = query(worksRef, where('userId', '==', userUid), where('type', '==', 'delivery'), orderBy('createdAt', 'desc'), limit(100));
  unsubscribes.push(
    createIncrementalSubscription(
      deliveryWorksQuery,
      setDeliveryWork,
      (error) => setError(error),
      (a, b) => b.createdAt - a.createdAt
    )
  );

  const deliveryShiftsQuery = query(shiftsRef, where('userId', '==', userUid), where('type', '==', 'delivery'), orderBy('date', 'desc'), limit(SHIFTS_QUERY_LIMIT));
  unsubscribes.push(
    createIncrementalSubscription(
      deliveryShiftsQuery,
      setDeliveryShifts,
      (error) => setError(error),
      (a, b) => new Date(b.date) - new Date(a.date),
      normalizeShiftDates
    )
  );

  return () => unsubscribes.forEach(unsub => unsub());
};

// ============================================================================
// WORKS (NEW STRUCTURE)
// ============================================================================

export const addJob = async (userUid, newJob, isDelivery = false) => {
  const { worksRef } = getCollections();

  let jobData = {
    userId: userUid,
    name: newJob.name,
    type: isDelivery ? 'delivery' : 'regular',
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  if (isDelivery) {
    jobData = {
      ...jobData,
      platform: newJob.platform || '',
      vehicle: newJob.vehicle || '',
      avatarColor: newJob.avatarColor || '#10B981',
      // Tips/fuel/km options and the note were only kept on edit before
      ...(newJob.configuration ? { configuration: newJob.configuration } : {}),
      ...(newJob.description ? { description: newJob.description } : {}),
    };
  } else {
    // For regular jobs, add all fields
    if (newJob.rates) {
      jobData.rates = newJob.rates;
    }
    if (newJob.baseRate !== undefined) {
      jobData.baseRate = newJob.baseRate;
    }
    if (newJob.color) {
      jobData.color = newJob.color;
    }
    if (newJob.description) {
      jobData.description = newJob.description;
    }
    if (newJob.australia88Eligible !== undefined) {
      jobData.australia88Eligible = newJob.australia88Eligible;
    }
    // Optional per-job visa settings: thresholds (null = defaults), and the
    // postcode + industry used for the specified-work check (F-3)
    ['australia88FullTimeDays', 'australia88StandardDayHours', 'australia88Postcode', 'australia88Industry'].forEach((key) => {
      if (newJob[key] !== undefined) jobData[key] = newJob[key];
    });
  }

  if (!isDelivery && (!jobData.name || !jobData.name.trim())) {
    throw new Error('Work name is required');
  }

  const docRef = doc(worksRef);
  await commitWrite(setDoc(docRef, jobData));
  return { ...jobData, id: docRef.id };
};

export const editJob = async (userUid, id, updatedData, isDelivery = false) => {
  const { worksRef } = getCollections();
  const jobRef = doc(worksRef, id);

  const dataWithMetadata = {
    ...updatedData,
    updatedAt: new Date(),
  };

  if (isDelivery) {
    dataWithMetadata.platform = updatedData.platform || '';
    dataWithMetadata.vehicle = updatedData.vehicle || '';
    dataWithMetadata.avatarColor = updatedData.avatarColor || '#10B981';
  } else {
    // For regular jobs, ensure rates are updated if provided
    if (updatedData.rates) {
      dataWithMetadata.rates = updatedData.rates;
    }
  }

  await commitWrite(updateDoc(jobRef, dataWithMetadata));
};

/**
 * Archives or restores a job (DATA-2). Archived jobs drop out of the pickers
 * for new shifts but keep all their shifts, so stats and the visa tracker are
 * unchanged. Works for regular and delivery jobs without touching other fields.
 */
export const setJobActive = async (userUid, id, active) => {
  const { worksRef } = getCollections();
  await commitWrite(updateDoc(doc(worksRef, id), { active: !!active, updatedAt: new Date() }));
};

export const deleteJob = async (userUid, id, isDelivery = false) => {
  if (!id || !id.trim()) {
    throw new Error('Work ID is required for deletion');
  }

  const { worksRef, shiftsRef } = getCollections();
  const jobRef = doc(worksRef, id);

  // Delete all shifts associated with this job using batch
  const shiftsQuery = query(shiftsRef, where('userId', '==', userUid), where('workId', '==', id));
  const shiftsSnapshot = await getDocs(shiftsQuery);

  // Batches hold at most 500 operations: delete shifts in chunks, the job last.
  const refs = [...shiftsSnapshot.docs.map((d) => d.ref), jobRef];
  for (let i = 0; i < refs.length; i += 450) {
    const batch = writeBatch(db);
    refs.slice(i, i + 450).forEach((ref) => batch.delete(ref));
    await commitWrite(batch.commit());
  }
};

// ============================================================================
// SHIFTS (NEW STRUCTURE)
// ============================================================================

export const addShift = async (userUid, newShift, isDelivery = false) => {
  const { shiftsRef } = getCollections();

  const crossesMidnight = shiftCrossesMidnight(newShift);
  const endDate = resolveShiftEndDate(newShift, crossesMidnight);

  let shiftData = {
    userId: userUid,
    workId: newShift.workId || null,
    type: isDelivery ? 'delivery' : 'regular',
    date: newShift.startDate || newShift.date,
    startDate: newShift.startDate || newShift.date,
    endDate,
    startTime: newShift.startTime || null,
    endTime: newShift.endTime || null,
    crossesMidnight,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Add Live Mode fields if present
  if (newShift.isLive) {
    shiftData.isLive = true;
    shiftData.liveSessionId = newShift.liveSessionId || null;
  }

  // Add creation method if present
  if (newShift.createdWith) {
    shiftData.createdWith = newShift.createdWith;
  }

  // Minutes paused during a Live Mode session (deducted in calculatePayment)
  if (newShift.pausedMinutes > 0) {
    shiftData.pausedMinutes = Math.round(newShift.pausedMinutes);
  }

  // Add break/smoko fields if present
  if (newShift.hadBreak !== undefined) {
    shiftData.hadBreak = newShift.hadBreak;
    shiftData.breakMinutes = newShift.breakMinutes || 0;
  }

  // Add notes if present
  if (newShift.notes) {
    shiftData.notes = newShift.notes;
  }

  if (isDelivery) {
    const baseEarnings = newShift.baseEarnings || 0;
    const tips = newShift.tips || 0;
    const totalEarnings = baseEarnings + tips;
    const fuelExpense = newShift.fuelExpense || 0;

    shiftData = {
      ...shiftData,
      baseEarnings,
      tips,
      totalEarnings,
      netEarnings: totalEarnings - fuelExpense,
      fuelExpense,
      orderCount: newShift.orderCount || 0,
      kilometers: newShift.kilometers || 0,
      platform: newShift.platform || '',
      vehicle: newShift.vehicle || '',
    };
  }

  const docRef = doc(shiftsRef);
  await commitWrite(setDoc(docRef, shiftData));
  return { ...shiftData, id: docRef.id };
};

/**
 * Add multiple shifts using Firestore writeBatch (max 500 per batch)
 * More efficient than individual addDoc calls for bulk operations
 */
export const addBulkShiftsService = async (userUid, shifts) => {
  const { shiftsRef } = getCollections();
  const MAX_BATCH_SIZE = 500;
  const results = [];

  // Process shifts in batches of 500
  for (let i = 0; i < shifts.length; i += MAX_BATCH_SIZE) {
    const chunk = shifts.slice(i, i + MAX_BATCH_SIZE);
    const batch = writeBatch(db);

    chunk.forEach(newShift => {
      const crossesMidnight = shiftCrossesMidnight(newShift);
      const endDate = resolveShiftEndDate(newShift, crossesMidnight);

      let shiftData = {
        userId: userUid,
        workId: newShift.workId || null,
        type: 'regular',
        date: newShift.startDate || newShift.date,
        startDate: newShift.startDate || newShift.date,
        endDate,
        startTime: newShift.startTime || null,
        endTime: newShift.endTime || null,
        crossesMidnight,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      if (newShift.createdWith) {
        shiftData.createdWith = newShift.createdWith;
      }
      if (newShift.hadBreak !== undefined) {
        shiftData.hadBreak = newShift.hadBreak;
        shiftData.breakMinutes = newShift.breakMinutes || 0;
      }
      if (newShift.notes) {
        shiftData.notes = newShift.notes;
      }

      const newDocRef = doc(shiftsRef);
      batch.set(newDocRef, shiftData);
      results.push({ ...shiftData, id: newDocRef.id });
    });

    await commitWrite(batch.commit());
  }

  return results;
};

export const editShift = async (userUid, id, updatedData, isDelivery = false) => {
  const { shiftsRef } = getCollections();
  const shiftRef = doc(shiftsRef, id);

  const crossesMidnight = shiftCrossesMidnight(updatedData);
  // An edit can turn an overnight shift into a same-day one (or the reverse),
  // so the end date is re-derived from the times instead of trusting whatever
  // the form carried over.
  const start = updatedData.startDate || updatedData.date;
  const endDate = crossesMidnight
    ? (updatedData.endDate && updatedData.endDate > start ? updatedData.endDate : addDaysToDateKey(start, 1))
    : start;

  let dataWithMetadata = {
    ...updatedData,
    updatedAt: new Date(),
    date: updatedData.startDate || updatedData.date,
    endDate,
    crossesMidnight,
  };

  if (isDelivery) {
    const baseEarnings = updatedData.baseEarnings || 0;
    const tips = updatedData.tips || 0;
    const totalEarnings = baseEarnings + tips;
    const fuelExpense = updatedData.fuelExpense || 0;

    dataWithMetadata = {
      ...dataWithMetadata,
      baseEarnings,
      tips,
      totalEarnings,
      netEarnings: totalEarnings - fuelExpense,
      fuelExpense,
      orderCount: updatedData.orderCount || 0,
      kilometers: updatedData.kilometers || 0,
      platform: updatedData.platform || '',
      vehicle: updatedData.vehicle || '',
    };
  }

  await commitWrite(updateDoc(shiftRef, dataWithMetadata));
};

export const deleteShift = async (userUid, id, isDelivery = false) => {
  const { shiftsRef } = getCollections();
  const shiftRef = doc(shiftsRef, id);
  return commitWrite(deleteDoc(shiftRef));
};

// ============================================================================
// PAYSLIPS — recibos cargados por el usuario (datos extraídos, no el PDF)
// ============================================================================

/**
 * Suscripción en tiempo real a los payslips del usuario.
 * IMPORTANTE: NO usamos orderBy en la query porque Firestore excluye
 * documentos cuyo campo de orderBy sea null/undefined. Como periodEnd puede
 * ser null (manual entry incompleto), ordenamos en cliente.
 */
export const subscribeToPayslips = (userUid, { setPayslips, setError }) => {
  const { payslipsRef } = getCollections();
  if (!userUid) return () => {};

  const q = query(
    payslipsRef,
    where('userId', '==', userUid),
    limit(200)
  );

  return createIncrementalSubscription(
    q,
    setPayslips,
    (error) => setError && setError(error),
    // Sort: primero los que tienen periodEnd (más recientes arriba),
    // después los sin periodEnd (incompletos) ordenados por createdAt desc.
    (a, b) => {
      if (a.periodEnd && b.periodEnd) return b.periodEnd.localeCompare(a.periodEnd);
      if (a.periodEnd && !b.periodEnd) return -1;
      if (!a.periodEnd && b.periodEnd) return 1;
      const aTime = a.createdAt?.toMillis?.() || 0;
      const bTime = b.createdAt?.toMillis?.() || 0;
      return bTime - aTime;
    }
  );
};

/**
 * Crea un payslip en Firestore. Devuelve el doc con su id.
 */
export const addPayslip = async (userUid, payslipData) => {
  const { payslipsRef } = getCollections();
  const data = {
    userId: userUid,
    periodStart: payslipData.periodStart || null,
    periodEnd: payslipData.periodEnd || null,
    hours: Number(payslipData.hours) || 0,
    gross: Number(payslipData.gross) || 0,
    tax: Number(payslipData.tax) || 0,
    source: payslipData.source || 'manual',
    fileName: payslipData.fileName || null,
    parseStatus: payslipData.parseStatus || null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  const docRef = await addDoc(payslipsRef, data);
  return { ...data, id: docRef.id };
};

/**
 * Actualiza un payslip existente. Devuelve el doc actualizado.
 */
export const updatePayslip = async (userUid, payslipId, updates) => {
  const { payslipsRef } = getCollections();
  const ref = doc(payslipsRef, payslipId);
  const data = {
    ...updates,
    updatedAt: new Date(),
  };
  // Coerción defensiva de los campos numéricos (igual que en addPayslip)
  if (updates.gross !== undefined) data.gross = Number(updates.gross) || 0;
  if (updates.tax !== undefined) data.tax = Number(updates.tax) || 0;
  if (updates.hours !== undefined) data.hours = Number(updates.hours) || 0;
  await updateDoc(ref, data);
  return { id: payslipId, ...data };
};

/**
 * Elimina un payslip por id.
 */
export const deletePayslip = async (userUid, payslipId) => {
  const { payslipsRef } = getCollections();
  const ref = doc(payslipsRef, payslipId);
  return deleteDoc(ref);
};

/**
 * Borra todos los payslips del usuario (para el botón Limpiar de la card).
 */
export const clearAllPayslips = async (userUid) => {
  const { payslipsRef } = getCollections();
  const q = query(payslipsRef, where('userId', '==', userUid));
  const snap = await getDocs(q);
  if (snap.empty) return 0;

  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();
  return snap.size;
};

// ============================================================================
// ACCOUNT MANAGEMENT
// ============================================================================

export const clearUserData = async (userUid) => {
  if (!userUid) {
    throw new Error('User ID is required');
  }

  const { worksRef, shiftsRef, payslipsRef } = getCollections();

  // Get all shifts, works and payslips for this user
  const shiftsQuery = query(shiftsRef, where('userId', '==', userUid));
  const shiftsSnapshot = await getDocs(shiftsQuery);

  const worksQuery = query(worksRef, where('userId', '==', userUid));
  const worksSnapshot = await getDocs(worksQuery);

  const payslipsQuery = query(payslipsRef, where('userId', '==', userUid));
  const payslipsSnapshot = await getDocs(payslipsQuery);

  // Delete all shifts, works and payslips using batch (max 500 operations per batch)
  const totalDocs = shiftsSnapshot.size + worksSnapshot.size + payslipsSnapshot.size;
  const MAX_BATCH_SIZE = 500;

  if (totalDocs <= MAX_BATCH_SIZE) {
    // Single batch if under limit
    const batch = writeBatch(db);
    shiftsSnapshot.docs.forEach(doc => batch.delete(doc.ref));
    worksSnapshot.docs.forEach(doc => batch.delete(doc.ref));
    payslipsSnapshot.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
  } else {
    // Multiple batches if over limit
    let batch = writeBatch(db);
    let operationCount = 0;

    for (const doc of shiftsSnapshot.docs) {
      batch.delete(doc.ref);
      operationCount++;

      if (operationCount === MAX_BATCH_SIZE) {
        await batch.commit();
        batch = writeBatch(db);
        operationCount = 0;
      }
    }

    for (const doc of worksSnapshot.docs) {
      batch.delete(doc.ref);
      operationCount++;

      if (operationCount === MAX_BATCH_SIZE) {
        await batch.commit();
        batch = writeBatch(db);
        operationCount = 0;
      }
    }

    for (const doc of payslipsSnapshot.docs) {
      batch.delete(doc.ref);
      operationCount++;

      if (operationCount === MAX_BATCH_SIZE) {
        await batch.commit();
        batch = writeBatch(db);
        operationCount = 0;
      }
    }

    // Commit remaining operations
    if (operationCount > 0) {
      await batch.commit();
    }
  }

  // Mark the data as cleared. The subscription is deliberately NOT touched: it is
  // server-managed (Stripe webhooks). Clear Everything cancels at period end, so
  // the user keeps what they already paid for; wiping the Stripe ids here used
  // to cut that access short and leave the webhooks unable to find the user.
  // liveModeUsage is not reset either, so the free monthly limit can't be
  // bypassed by clearing data.
  const userDocRef = getUserDocRef(userUid);
  await setDoc(userDocRef, {
    dataCleared: true,
    dataClearedAt: new Date(),
    updatedAt: new Date(),
  }, { merge: true });

  return {
    shiftsDeleted: shiftsSnapshot.size,
    worksDeleted: worksSnapshot.size,
  };
};

// ============================================================================
// FEEDBACK / REVIEWS
// ============================================================================

export const submitFeedback = async (feedbackData) => {
  const feedbackDocRef = doc(db, 'feedback', feedbackData.userId);

  await setDoc(feedbackDocRef, {
    userId: feedbackData.userId,
    displayName: feedbackData.displayName || '',
    rating: feedbackData.rating,
    comment: feedbackData.comment || '',
    isAnonymous: feedbackData.isAnonymous || false,
    status: 'pending',
    createdAt: serverTimestamp(),
  });

  return { id: feedbackData.userId };
};

export const getUserFeedback = async (userId) => {
  const feedbackDocRef = doc(db, 'feedback', userId);
  const snap = await getDoc(feedbackDocRef);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
};

export const getFeedbackReviews = async () => {
  const { feedbackRef } = getCollections();

  // Only show approved reviews, limit to 50 max (we display 10)
  const q = query(feedbackRef, where('status', '==', 'approved'), orderBy('createdAt', 'desc'), limit(50));
  const snapshot = await getDocs(q);

  const allReviews = snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate() || new Date(),
  }));

  // Deterministic daily shuffle - show 10 random reviews per day
  const today = new Date();
  const daySeed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  const seededShuffle = (arr, seed) => {
    const shuffled = [...arr];
    let s = seed;
    for (let i = shuffled.length - 1; i > 0; i--) {
      s = (s * 16807) % 2147483647;
      const j = s % (i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  return seededShuffle(allReviews, daySeed).slice(0, 10);
};

// ─── Admin panel: moderation & usage ─────────────────────────────────────────
// All functions below are admin-only; firestore.rules enforces the access.

// Every review (any status) for the moderation panel.
export const getAllFeedback = async () => {
  const { feedbackRef } = getCollections();
  const q = query(feedbackRef, orderBy('createdAt', 'desc'), limit(200));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: d.data().createdAt?.toDate?.() || null,
  }));
};

// Approve / reject a review (status: 'approved' | 'rejected' | 'pending').
export const updateFeedbackStatus = async (feedbackId, status) => {
  await updateDoc(doc(db, 'feedback', feedbackId), { status });
};

// Manually grant/revoke Premium for a user, bypassing Stripe entirely.
// Firestore rules block clients from ever setting subscription.isPremium to
// true directly, so this must go through the adminSetPremiumStatus Cloud
// Function (Admin SDK, gated by the `admin` custom claim server-side).
export const setUserPremiumStatus = async (targetUserId, grant) => {
  const fn = httpsCallable(functions, 'adminSetPremiumStatus');
  const result = await fn({ targetUserId, grant });
  return result.data;
};

// Product announcement email (adminSendAnnouncement Cloud Function, Resend).
// mode: 'test' (to the admin only) | 'count' (recipients, nothing sent) | 'send'.
export const sendAdminAnnouncement = async (mode, content) => {
  const fn = httpsCallable(functions, 'adminSendAnnouncement');
  const result = await fn({ mode, content });
  return result.data;
};

// Basic user list for the admin panel.
export const getAllUsers = async (max = 100) => {
  const { usersRef } = getCollections();
  const snapshot = await getDocs(query(usersRef, limit(max)));
  return snapshot.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      email: data.email || '',
      displayName: data.displayName || '',
      isPremium: data.subscription?.isPremium === true,
      plan: data.subscription?.plan || 'free',
      manualGrant: data.subscription?.manualGrant === true,
      hasStripeSubscription: !!data.subscription?.stripeSubscriptionId,
      createdAt: data.createdAt?.toDate?.() || data.createdAt || null,
    };
  });
};

// count() that fails soft (UI shows "—") but records WHY in `errors`, so the
// admin panel can surface it instead of silently rendering an empty dashboard.
const makeSafeCount = (errors) => async (label, q) => {
  try {
    const snap = await getCountFromServer(q);
    return snap.data().count;
  } catch (err) {
    errors.push(`${label}: ${err?.code || err?.message || 'unknown'}`);
    return null;
  }
};

// On-demand usage counts for the cost dashboard. Uses count() aggregation —
// each count is ONE read regardless of collection size, so this stays cheap.
export const getUsageStats = async () => {
  const { usersRef, shiftsRef, worksRef, feedbackRef } = getCollections();
  const liveSessionsRef = collection(db, 'liveSessions');

  const days30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const errors = [];
  const safeCount = makeSafeCount(errors);

  const [
    totalUsers, newUsers30d,
    totalShifts, shifts30d,
    totalWorks,
    totalFeedback, pendingFeedback,
    totalLiveSessions,
  ] = await Promise.all([
    safeCount('totalUsers', usersRef),
    safeCount('newUsers30d', query(usersRef, where('createdAt', '>=', days30))),
    safeCount('totalShifts', shiftsRef),
    safeCount('shifts30d', query(shiftsRef, where('createdAt', '>=', days30))),
    safeCount('totalWorks', worksRef),
    safeCount('totalFeedback', feedbackRef),
    safeCount('pendingFeedback', query(feedbackRef, where('status', '==', 'pending'))),
    safeCount('totalLiveSessions', liveSessionsRef),
  ]);

  return {
    totalUsers, newUsers30d,
    totalShifts, shifts30d,
    totalWorks,
    totalFeedback, pendingFeedback,
    totalLiveSessions,
    errors,
  };
};

// Subscription & trial funnel for the admin panel. On-demand count() queries
// (~1 read each). trialsStarted = users who ever started the trial (trial_records
// is a one-time record per user). Conversion/churn are derived in the UI.
export const getSubscriptionMetrics = async () => {
  const { usersRef } = getCollections();
  const trialRecordsRef = collection(db, 'trial_records');

  const errors = [];
  const safeCount = makeSafeCount(errors);
  const byStatus = (s) => safeCount(s, query(usersRef, where('subscription.status', '==', s)));

  const [trialsStarted, trialing, activePaid, cancelling, cancelled, pastDue] = await Promise.all([
    safeCount('trialsStarted', trialRecordsRef),
    byStatus('trialing'),
    byStatus('active'),
    byStatus('cancelling'),
    byStatus('cancelled'),
    byStatus('past_due'),
  ]);

  return { trialsStarted, trialing, activePaid, cancelling, cancelled, pastDue, errors };
};
