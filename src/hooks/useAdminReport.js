// src/hooks/useAdminReport.js
// Loads the /admin report on demand (it's computed server-side, ~1 call).

import { useCallback, useState } from 'react';
import { getAdminReport } from '../services/firebaseService';
import logger from '../utils/logger';

const useAdminReport = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await getAdminReport());
    } catch (err) {
      logger.error('[admin] report failed', err);
      setError(err?.code || err?.message || 'unknown');
    } finally {
      setLoading(false);
    }
  }, []);

  // Optimistic update of one user row (after granting/revoking Premium).
  const patchUser = useCallback((id, patch) => {
    setData((prev) => prev && { ...prev, userRows: prev.userRows.map((u) => (u.id === id ? { ...u, ...patch } : u)) });
  }, []);

  return { report: data?.report || null, userRows: data?.userRows || [], loading, error, load, patchUser };
};

export default useAdminReport;
