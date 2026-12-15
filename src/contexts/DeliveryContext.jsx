// src/contexts/DeliveryContext.jsx
// RESTRUCTURED FOR OPTIMIZED KPI ANALYTICS

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import * as firebaseService from '../services/firebaseService';
import { trackActivation } from '../utils/analytics';

const DeliveryContext = createContext();

export const useDeliveryContext = () => {
  return useContext(DeliveryContext);
};

export const DeliveryProvider = ({ children }) => {
  const { currentUser } = useAuth();

  const [deliveryWork, setDeliveryWorks] = useState([]);
  const [deliveryShifts, setDeliveryShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Latest counts for the activation funnel, read inside stable callbacks
  const countsRef = useRef({ works: 0, shifts: 0 });
  countsRef.current = { works: deliveryWork.length, shifts: deliveryShifts.length };

  useEffect(() => {
    if (currentUser) {
      setLoading(true);

      // Loading ends with the first snapshot of both listeners (see DataContext)
      const pending = new Set(['works', 'shifts']);
      const markLoaded = (key) => {
        if (!pending.delete(key)) return;
        if (pending.size === 0) setLoading(false);
      };
      const wrap = (key, setter) => (updater) => { setter(updater); markLoaded(key); };

      const unsubscribe = firebaseService.subscribeToDeliveryData(
        currentUser.uid,
        {
          setDeliveryWork: wrap('works', setDeliveryWorks),
          setDeliveryShifts: wrap('shifts', setDeliveryShifts),
          setError: (err) => { setError(err); setLoading(false); },
        }
      );

      // Safety net only: never keep the spinner forever
      const timeoutId = setTimeout(() => setLoading(false), 10000);

      return () => {
        clearTimeout(timeoutId);
        unsubscribe();
      };
    } else {
      setDeliveryWorks([]);
      setDeliveryShifts([]);
      setLoading(false);
    }
  }, [currentUser]);

  const addDeliveryJob = useCallback(async (newJob) => {
    if (!currentUser) throw new Error("Unauthenticated user");
    try {
      const isFirst = countsRef.current.works === 0;
      const result = await firebaseService.addJob(currentUser.uid, newJob, true);
      if (isFirst) trackActivation('first_work_created', { kind: 'delivery' });
      return result;
    } catch (err) {
      setError('Error adding delivery work: ' + err.message);
      throw err;
    }
  }, [currentUser]);

  const editDeliveryJob = useCallback(async (id, updatedData) => {
    if (!currentUser) throw new Error("Unauthenticated user");
    try {
      await firebaseService.editJob(currentUser.uid, id, updatedData, true);
    } catch (err) {
      setError('Error editing delivery work: ' + err.message);
      throw err;
    }
  }, [currentUser]);

  const deleteDeliveryJob = useCallback(async (id) => {
    if (!currentUser) throw new Error("Unauthenticated user");
    try {
      await firebaseService.deleteJob(currentUser.uid, id, true);
    } catch (err) {
      setError('Error deleting delivery work: ' + err.message);
      throw err;
    }
  }, [currentUser]);

  const addDeliveryShift = useCallback(async (newShift) => {
    if (!currentUser) throw new Error("Unauthenticated user");
    try {
      const isFirst = countsRef.current.shifts === 0;
      const result = await firebaseService.addShift(currentUser.uid, newShift, true);
      if (isFirst) trackActivation('first_shift_logged', { kind: 'delivery' });
      return result;
    } catch (err) {
      setError('Error adding delivery shift: ' + err.message);
      throw err;
    }
  }, [currentUser]);

  const editDeliveryShift = useCallback(async (id, updatedData) => {
    if (!currentUser) throw new Error("Unauthenticated user");
    try {
      await firebaseService.editShift(currentUser.uid, id, updatedData, true);
    } catch (err) {
      setError('Error editing delivery shift: ' + err.message);
      throw err;
    }
  }, [currentUser]);

  const deleteDeliveryShift = useCallback(async (id) => {
    if (!currentUser) throw new Error("Unauthenticated user");
    try {
      await firebaseService.deleteShift(currentUser.uid, id);
    } catch (err) {
      setError('Error deleting delivery shift: ' + err.message);
      throw err;
    }
  }, [currentUser]);

  const value = {
    deliveryWork,
    deliveryShifts,
    loading,
    error,
    addDeliveryJob,
    editDeliveryJob,
    deleteDeliveryJob,
    addDeliveryShift,
    editDeliveryShift,
    deleteDeliveryShift,
  };

  return <DeliveryContext.Provider value={value}>{children}</DeliveryContext.Provider>;
};

export default DeliveryProvider;
