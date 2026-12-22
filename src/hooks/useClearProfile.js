// src/hooks/useClearProfile.js

import { useState, useCallback } from 'react';
import { clearUserData } from '../services/firebaseService';
import { useAuth } from '../contexts/AuthContext';

export const useClearProfile = () => {
  const { currentUser } = useAuth();
  const [clearing, setClearing] = useState(false);
  const [result, setResult] = useState(null);

  const clearProfile = useCallback(async () => {
    if (!currentUser?.uid) {
      return null;
    }

    setClearing(true);
    setResult(null);

    try {
      const clearResult = await clearUserData(currentUser.uid);
      setResult(clearResult);
      return clearResult;
    } finally {
      setClearing(false);
    }
  }, [currentUser?.uid]);

  const reset = useCallback(() => {
    setResult(null);
  }, []);

  return {
    clearing,
    result,
    clearProfile,
    reset,
  };
};

export default useClearProfile;
