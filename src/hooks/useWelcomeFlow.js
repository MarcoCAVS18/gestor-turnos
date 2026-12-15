// src/hooks/useWelcomeFlow.js
// State and persistence of the first-run welcome flow: decides whether to
// show it (once per account, synced across devices) and stores what the
// user chose. The UI lives in components/onboarding/WelcomeFlow.

import { useCallback, useEffect, useState } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useApp } from '../contexts/AppContext';
import { trackActivation } from '../utils/analytics';
import logger from '../utils/logger';

// Same key the old demo used, so people who already saw it never get this.
const SEEN_KEY = 'orary_demo_seen';

export const PURPOSES = ['shifts', 'visa', 'delivery'];

const markSeenLocally = () => {
  try { localStorage.setItem(SEEN_KEY, 'true'); } catch { /* private mode */ }
};

export const useWelcomeFlow = () => {
  const { currentUser } = useAuth();
  const { savePreferences, addJob } = useApp();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!currentUser) return undefined;
    try { if (localStorage.getItem(SEEN_KEY)) return undefined; } catch { /* private mode */ }

    let cancelled = false;
    let timer;
    getDoc(doc(db, 'users', currentUser.uid))
      .then((snap) => {
        const data = snap.data() || {};
        if (data.demoDone || data.onboarding?.completedAt) {
          markSeenLocally();
          return;
        }
        // Let the dashboard render underneath first
        if (!cancelled) timer = setTimeout(() => setIsOpen(true), 400);
      })
      .catch(() => { /* offline: try again next visit */ });

    return () => { cancelled = true; clearTimeout(timer); };
  }, [currentUser]);

  /**
   * Saves what was answered (every part optional) and closes the flow.
   * @param {object} result
   * @param {string[]} result.purposes
   * @param {string|null} result.country
   * @param {string|null} result.region
   * @param {object|null} result.work - job to create, already normalized
   * @param {string} result.endedAt - step id where the user finished or skipped
   */
  const finish = useCallback(async ({ purposes = [], country = null, region = null, work = null, endedAt }) => {
    setIsOpen(false);
    markSeenLocally();
    if (!currentUser) return;

    const preferences = {};
    if (country) {
      preferences.holidayCountry = country;
      preferences.holidayRegion = region || null;
    }
    if (purposes.includes('delivery')) preferences.deliveryEnabled = true;

    const tasks = [
      setDoc(doc(db, 'users', currentUser.uid), {
        demoDone: true,
        onboarding: { version: 2, purposes, endedAt, createdWork: Boolean(work), completedAt: serverTimestamp() },
      }, { merge: true }),
    ];
    if (Object.keys(preferences).length) tasks.push(savePreferences(preferences));
    if (work) tasks.push(addJob(work));

    const results = await Promise.allSettled(tasks);
    results
      .filter((r) => r.status === 'rejected')
      .forEach((r) => logger.error('Welcome flow: could not save', r.reason));

    trackActivation('onboarding_complete', {
      ended_at: endedAt,
      purposes: purposes.join(',') || 'none',
      created_work: Boolean(work),
    });
  }, [currentUser, savePreferences, addJob]);

  return { isOpen, finish };
};
