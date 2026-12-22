// src/contexts/DataContext.jsx
// RESTRUCTURED FOR OPTIMIZED KPI ANALYTICS

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import * as firebaseService from '../services/firebaseService';
import { trackActivation } from '../utils/analytics';

const DataContext = createContext();

export const useDataContext = () => {
  return useContext(DataContext);
};

export const DataProvider = ({ children }) => {
  const { currentUser } = useAuth();

  const [works, setWorks] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shiftsLimitReached, setShiftsLimitReached] = useState(false);

  // Latest counts for the activation funnel, read inside stable callbacks
  const countsRef = useRef({ works: 0, shifts: 0 });
  countsRef.current = { works: works.length, shifts: shifts.length };

  useEffect(() => {
    if (currentUser) {
      setLoading(true);

      // Loading ends when both listeners have delivered their first snapshot
      // (from the local cache or the server), not after a fixed delay: on a
      // slow connection the 1 s timer showed "no shifts yet" before the data.
      const pending = new Set(['works', 'shifts']);
      const markLoaded = (key) => {
        if (!pending.delete(key)) return;
        if (pending.size === 0) setLoading(false);
      };
      const wrap = (key, setter) => (updater) => { setter(updater); markLoaded(key); };

      const unsubscribe = firebaseService.subscribeToNormalData(
        currentUser.uid,
        {
          setWorks: wrap('works', setWorks),
          setShifts: wrap('shifts', setShifts),
          setError: () => setLoading(false),
          setShiftsLimitReached,
        }
      );

      // Safety net only: never keep the spinner forever
      const timeoutId = setTimeout(() => setLoading(false), 10000);

      return () => {
        clearTimeout(timeoutId);
        unsubscribe();
      };
    } else {
      setWorks([]);
      setShifts([]);
      setLoading(false);
    }
  }, [currentUser]);

  const addJob = useCallback(async (newJob) => {
    if (!currentUser) throw new Error("User not authenticated");
    const isFirst = countsRef.current.works === 0;
    const result = await firebaseService.addJob(currentUser.uid, newJob);
    if (isFirst) trackActivation('first_work_created', { kind: 'regular', visa_eligible: Boolean(newJob.australia88Eligible) });
    return result;
  }, [currentUser]);

  const editJob = useCallback(async (id, updatedData) => {
    if (!currentUser) throw new Error("User not authenticated");
    await firebaseService.editJob(currentUser.uid, id, updatedData);
  }, [currentUser]);

  const deleteJob = useCallback(async (id) => {
    if (!currentUser) throw new Error("User not authenticated");
    await firebaseService.deleteJob(currentUser.uid, id);
  }, [currentUser]);

  // Archive (active = false) or restore a job, regular or delivery (DATA-2)
  const setWorkActive = useCallback(async (id, active) => {
    if (!currentUser) throw new Error("User not authenticated");
    await firebaseService.setJobActive(currentUser.uid, id, active);
  }, [currentUser]);

  const addShift = useCallback(async (newShift) => {
    if (!currentUser) throw new Error("User not authenticated");
    const isFirst = countsRef.current.shifts === 0;
    const result = await firebaseService.addShift(currentUser.uid, newShift);
    if (isFirst) trackActivation('first_shift_logged', { kind: 'regular' });
    return result;
  }, [currentUser]);

  const addBulkShifts = useCallback(async (shifts) => {
    if (!currentUser) throw new Error("User not authenticated");
    if (!shifts || shifts.length === 0) {
      throw new Error("No shifts to create");
    }

    // Use batch writes for efficiency (single network round-trip per 500 docs)
    const results = await firebaseService.addBulkShiftsService(currentUser.uid, shifts);
    return results;
  }, [currentUser]);

  const editShift = useCallback(async (id, updatedData) => {
    if (!currentUser) throw new Error("User not authenticated");
    await firebaseService.editShift(currentUser.uid, id, updatedData);
  }, [currentUser]);

  const deleteShift = useCallback(async (id) => {
    if (!currentUser) throw new Error("User not authenticated");
    await firebaseService.deleteShift(currentUser.uid, id);
  }, [currentUser]);

  const value = {
    works,
    shifts,
    loading,
    shiftsLimitReached,
    addJob,
    setWorkActive,
    editJob,
    deleteJob,
    addShift,
    addBulkShifts,
    editShift,
    deleteShift,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export default DataProvider;
