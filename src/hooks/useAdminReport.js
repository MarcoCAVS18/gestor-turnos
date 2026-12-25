// src/hooks/useAdminReport.js
// Loads the /admin report on demand (it's computed server-side, ~1 call),
// plus the screen-only lists that come with it: reviews and the admin log.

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
      // The function's message names the Google sign-in requirement explicitly.
      setError(err?.message === 'admin-google-required' ? err.message : (err?.code || err?.message || 'unknown'));
    } finally {
      setLoading(false);
    }
  }, []);

  // Optimistic update of one user row (after granting/revoking Premium).
  const patchUser = useCallback((id, patch) => {
    setData((prev) => prev && { ...prev, userRows: prev.userRows.map((u) => (u.id === id ? { ...u, ...patch } : u)) });
  }, []);

  const patchFeedback = useCallback((id, patch) => {
    setData((prev) => prev && { ...prev, feedbackItems: prev.feedbackItems.map((f) => (f.id === id ? { ...f, ...patch } : f)) });
  }, []);

  // After switching an automatic email (Admin → Comms)
  const patchAutomation = useCallback((key, state) => {
    setData((prev) => prev && { ...prev, automations: { ...(prev.automations || {}), [key]: state } });
  }, []);

  return {
    report: data?.report || null,
    automations: data?.automations || null,
    userRows: data?.userRows || [],
    feedbackItems: data?.feedbackItems || [],
    auditLog: data?.auditLog || [],
    loading,
    error,
    load,
    patchUser,
    patchFeedback,
    patchAutomation,
  };
};

export default useAdminReport;
