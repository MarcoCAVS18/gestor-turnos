// src/hooks/useShiftImport.js
// State of "Import shifts from a spreadsheet": the file read, which column is
// which, the date format, what to do with job names Orary doesn't know, the
// preview of what will be created, and the import itself (addBulkShifts).

import { useMemo, useState } from 'react';
import { useDataContext } from '../contexts/DataContext';
import {
  parseCsv, guessMapping, guessDateFormat, unknownJobNames, buildShifts,
  REQUIRED_FIELDS, MAX_IMPORT_ROWS,
} from '../services/dataImport/parse';
import logger from '../utils/logger';

const MAX_FILE_BYTES = 5 * 1024 * 1024;

// Day-first unless the device is set to US English
const localeDateFormat = () => (
  typeof navigator !== 'undefined' && /^en-us$/i.test(navigator.language || '') ? 'mdy' : 'dmy'
);

export const useShiftImport = () => {
  const { works = [], shifts = [], addBulkShifts } = useDataContext() || {};
  const [file, setFile] = useState(null); // { name, headers, rows, truncated }
  const [mapping, setMapping] = useState({});
  const [dateFormat, setDateFormat] = useState('dmy');
  const [defaultWorkId, setDefaultWorkId] = useState('');
  const [jobChoices, setJobChoices] = useState({});
  // { state: 'idle' | 'error' | 'importing' | 'done', reason?, count? }
  const [status, setStatus] = useState({ state: 'idle' });

  const load = async (picked) => {
    if (!picked) return;
    if (picked.size > MAX_FILE_BYTES) { setStatus({ state: 'error', reason: 'tooBig' }); return; }
    try {
      const { headers, rows } = parseCsv(await picked.text());
      if (!headers.length || !rows.length) { setStatus({ state: 'error', reason: 'empty' }); return; }
      const guessed = guessMapping(headers);
      setFile({ name: picked.name, headers, rows, truncated: rows.length > MAX_IMPORT_ROWS });
      setMapping(guessed);
      setDateFormat(guessed.date == null
        ? localeDateFormat()
        : guessDateFormat(rows.map((r) => r[guessed.date]), localeDateFormat()));
      setDefaultWorkId(works.length === 1 ? works[0].id : '');
      setJobChoices({});
      setStatus({ state: 'idle' });
    } catch (error) {
      logger.error('Shift import: could not read the file', error);
      setStatus({ state: 'error', reason: 'read' });
    }
  };

  const setColumn = (field, value) => setMapping((prev) => ({ ...prev, [field]: value === '' ? null : Number(value) }));
  const setJobChoice = (name, workId) => setJobChoices((prev) => ({ ...prev, [name]: workId }));

  const missingFields = REQUIRED_FIELDS.filter((f) => mapping[f] == null);
  const unknownJobs = useMemo(
    () => (file ? unknownJobNames(file.rows, mapping.job, works) : []),
    [file, mapping.job, works]
  );
  const preview = useMemo(() => {
    if (!file || missingFields.length) return null;
    return buildShifts({ rows: file.rows, mapping, dateFormat, works, defaultWorkId, jobChoices, existingShifts: shifts });
  }, [file, mapping, dateFormat, works, defaultWorkId, jobChoices, shifts, missingFields.length]);

  const run = async () => {
    if (!preview?.shifts.length || status.state === 'importing') return;
    setStatus({ state: 'importing' });
    try {
      await addBulkShifts(preview.shifts);
      setStatus({ state: 'done', count: preview.shifts.length });
      setFile(null);
    } catch (error) {
      logger.error('Shift import failed', error);
      setStatus({ state: 'error', reason: 'save' });
    }
  };

  const reset = () => { setFile(null); setStatus({ state: 'idle' }); };

  return {
    works, file, mapping, dateFormat, defaultWorkId, jobChoices, unknownJobs, missingFields, preview, status,
    load, setColumn, setDateFormat, setDefaultWorkId, setJobChoice, run, reset,
  };
};
