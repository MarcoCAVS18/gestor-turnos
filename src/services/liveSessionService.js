// src/services/liveSessionService.js
// Service for managing Live Mode sessions in Firebase

import {
  doc,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  getDocs,
  serverTimestamp,
  Timestamp,
  runTransaction,
} from 'firebase/firestore';
import { db } from './firebase';
import logger from '../utils/logger';
import { AppError } from '../utils/userError';

export const LIVE_ALREADY_ACTIVE = 'live-already-active';

// ============================================================================
// COLLECTION REFERENCE
// ============================================================================

const getLiveSessionsRef = () => collection(db, 'liveSessions');

// ============================================================================
// CREATE LIVE SESSION
// ============================================================================

export const createLiveSession = async (userId, workId) => {
  if (!userId) throw new Error('User ID is required');
  if (!workId) throw new Error('Work ID is required');

  // Use a deterministic lock document to prevent race conditions
  const lockRef = doc(db, 'liveSessions', `lock_${userId}`);

  return await runTransaction(db, async (transaction) => {
    const lockDoc = await transaction.get(lockRef);

    // Check if there's already an active session via the lock
    if (lockDoc.exists() && lockDoc.data().status !== 'completed') {
      throw new AppError('modals.activeSession', { code: LIVE_ALREADY_ACTIVE });
    }

    // Also check with query as fallback
    const existingSession = await getActiveLiveSession(userId);
    if (existingSession) {
      // If the lock is already 'completed' but a session is still 'active' in
      // Firestore, this is an orphaned session left behind by a previous bug
      // (the lock doc was accidentally treated as the session and "finished",
      // leaving the real session document in an active state). Auto-clean it.
      const lockIsCompleted = lockDoc.exists() && lockDoc.data().status === 'completed';
      if (lockIsCompleted) {
        const orphanRef = doc(getLiveSessionsRef(), existingSession.id);
        await updateDoc(orphanRef, {
          status: 'completed',
          completedAt: Timestamp.now(),
          updatedAt: serverTimestamp(),
        });
      } else {
        throw new AppError('modals.activeSession', { code: LIVE_ALREADY_ACTIVE });
      }
    }

    const liveSessionsRef = getLiveSessionsRef();
    const now = Timestamp.now();

    const sessionData = {
      userId,
      workId,
      startedAt: now,
      pausedAt: null,
      totalPauseDuration: 0,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await addDoc(liveSessionsRef, sessionData);

    // Write lock document
    transaction.set(lockRef, { sessionId: docRef.id, userId, status: 'active', updatedAt: serverTimestamp() });

    return {
      id: docRef.id,
      ...sessionData,
      startedAt: now.toDate(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  });
};

// ============================================================================
// GET ACTIVE LIVE SESSION
// ============================================================================

export const getActiveLiveSession = async (userId) => {
  if (!userId) return null;

  const liveSessionsRef = getLiveSessionsRef();
  const activeQuery = query(
    liveSessionsRef,
    where('userId', '==', userId),
    where('status', 'in', ['active', 'paused'])
  );

  const snapshot = await getDocs(activeQuery);

  if (snapshot.empty) return null;

  // The lock document (id = lock_<userId>) shares this collection and matches
  // the same query fields — filter it out to only process real session documents.
  const sessionDoc = snapshot.docs.find(d => !d.id.startsWith('lock_'));
  if (!sessionDoc) return null;

  const doc = sessionDoc;
  const data = doc.data();

  return {
    id: doc.id,
    ...data,
    startedAt: data.startedAt?.toDate() || new Date(),
    pausedAt: data.pausedAt?.toDate() || null,
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
  };
};

// ============================================================================
// PAUSE LIVE SESSION
// ============================================================================

export const pauseLiveSession = async (sessionId) => {
  if (!sessionId) throw new Error('Session ID is required');

  const liveSessionsRef = getLiveSessionsRef();
  const sessionRef = doc(liveSessionsRef, sessionId);

  const updateData = {
    pausedAt: Timestamp.now(),
    status: 'paused',
    updatedAt: serverTimestamp(),
  };

  await updateDoc(sessionRef, updateData);
};

// ============================================================================
// RESUME LIVE SESSION
// ============================================================================

export const resumeLiveSession = async (sessionId, currentPauseDuration) => {
  if (!sessionId) throw new Error('Session ID is required');

  const liveSessionsRef = getLiveSessionsRef();
  const sessionRef = doc(liveSessionsRef, sessionId);

  const updateData = {
    pausedAt: null,
    totalPauseDuration: currentPauseDuration || 0,
    status: 'active',
    updatedAt: serverTimestamp(),
  };

  await updateDoc(sessionRef, updateData);
};

// ============================================================================
// COMPLETE LIVE SESSION
// ============================================================================

export const completeLiveSession = async (sessionId, finalPauseDuration, userId) => {
  if (!sessionId) throw new Error('Session ID is required');

  const liveSessionsRef = getLiveSessionsRef();
  const sessionRef = doc(liveSessionsRef, sessionId);

  const updateData = {
    status: 'completed',
    totalPauseDuration: finalPauseDuration || 0,
    completedAt: Timestamp.now(),
    updatedAt: serverTimestamp(),
  };

  await updateDoc(sessionRef, updateData);

  // Clear the lock document
  if (userId) {
    const lockRef = doc(db, 'liveSessions', `lock_${userId}`);
    await updateDoc(lockRef, { status: 'completed', updatedAt: serverTimestamp() }).catch(() => {});
  }
};

// ============================================================================
// DELETE LIVE SESSION
// ============================================================================

export const deleteLiveSession = async (sessionId) => {
  if (!sessionId) throw new Error('Session ID is required');

  const liveSessionsRef = getLiveSessionsRef();
  const sessionRef = doc(liveSessionsRef, sessionId);

  await deleteDoc(sessionRef);
};

// ============================================================================
// SUBSCRIBE TO LIVE SESSION (REAL-TIME)
// ============================================================================

export const subscribeToLiveSession = (userId, callback) => {
  if (!userId) {
    callback(null);
    return () => {};
  }

  const liveSessionsRef = getLiveSessionsRef();
  const activeQuery = query(
    liveSessionsRef,
    where('userId', '==', userId),
    where('status', 'in', ['active', 'paused'])
  );

  return onSnapshot(activeQuery, (snapshot) => {
    if (snapshot.empty) {
      callback(null);
      return;
    }

    // The lock document (id = lock_<userId>) lives in the same collection and
    // matches the query (it has userId + status:'active'). Skip it so we only
    // process the real session document.
    const sessionDoc = snapshot.docs.find(d => !d.id.startsWith('lock_'));
    if (!sessionDoc) {
      callback(null);
      return;
    }

    const doc = sessionDoc;
    const data = doc.data();

    callback({
      id: doc.id,
      ...data,
      startedAt: data.startedAt?.toDate() || new Date(),
      pausedAt: data.pausedAt?.toDate() || null,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    });
  }, (error) => {
    logger.error('Error subscribing to live session:', error);
    callback(null);
  });
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/** Worked time (pauses out) up to `at`, by default now. */
export const calculateElapsedTime = (session, at = new Date()) => {
  if (!session || !session.startedAt) return 0;

  const start = session.startedAt instanceof Date
    ? session.startedAt
    : new Date(session.startedAt);

  let elapsed = at.getTime() - start.getTime();

  // Subtract total pause duration
  elapsed -= (session.totalPauseDuration || 0);

  // If currently paused, subtract the part of that pause before `at`
  if (session.status === 'paused' && session.pausedAt) {
    const pauseStart = session.pausedAt instanceof Date
      ? session.pausedAt
      : new Date(session.pausedAt);
    elapsed -= Math.max(0, at.getTime() - pauseStart.getTime());
  }

  return Math.max(0, elapsed);
};

export const formatElapsedTime = (milliseconds) => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    hours,
    minutes,
    seconds,
    formatted: `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`,
  };
};
