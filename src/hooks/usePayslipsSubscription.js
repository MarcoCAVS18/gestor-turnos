// src/hooks/usePayslipsSubscription.js
// Real-time list of the user's payslips (Firestore), nothing derived.
// `loaded` turns true after the first snapshot (or an error), so callers can
// tell "no payslips" apart from "not loaded yet".
// Base for usePayslipsData (full calculations) and useHasCompletePayslips
// (navigation gating). Identical queries share one Firestore listener.

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import * as firebaseService from '../services/firebaseService';
import logger from '../utils/logger';

export const usePayslipsSubscription = () => {
  const { currentUser } = useAuth() || {};
  const [payslips, setPayslips] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!currentUser?.uid) return undefined;
    return firebaseService.subscribeToPayslips(currentUser.uid, {
      setPayslips: (next) => { setPayslips(next); setLoaded(true); },
      setError: (err) => { logger.warn('subscribeToPayslips error', err); setLoaded(true); },
    });
  }, [currentUser?.uid]);

  return { payslips, loaded };
};

export default usePayslipsSubscription;
