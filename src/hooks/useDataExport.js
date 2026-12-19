// src/hooks/useDataExport.js
// Runs one "Download my data" export at a time and reports its state.

import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { buildJsonExport, buildShiftsCsvExport } from '../services/dataExport';
import { downloadFile } from '../utils/downloadFile';
import logger from '../utils/logger';

const BUILDERS = { json: buildJsonExport, csv: buildShiftsCsvExport };

export const useDataExport = () => {
  const { currentUser } = useAuth();
  // { format: 'json' | 'csv' | null, state: 'idle' | 'working' | 'done' | 'error' }
  const [status, setStatus] = useState({ format: null, state: 'idle' });

  const run = async (format) => {
    if (!currentUser || status.state === 'working') return;
    setStatus({ format, state: 'working' });
    try {
      const { blob, filename } = await BUILDERS[format](currentUser);
      await downloadFile(blob, filename);
      setStatus({ format, state: 'done' });
    } catch (error) {
      logger.error('Data export failed:', error);
      setStatus({ format, state: 'error' });
    }
  };

  return { status, run };
};
