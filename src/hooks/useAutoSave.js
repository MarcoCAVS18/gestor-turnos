// src/hooks/useAutoSave.js
// Saves a settings value a moment after the user stops changing it, so
// settings never need a "Save" button. Returns the status for a small
// "Saving… / Saved" hint (see SaveStatus).
//
//   const status = useAutoSave(value, { isDirty, save, validate });

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import logger from '../utils/logger';
import { userErrorMessage } from '../utils/userError';

/**
 * @param {*} value - what to save; a new value (by JSON) restarts the timer
 * @param {object} options
 * @param {boolean} options.isDirty - differs from what is stored
 * @param {(value) => Promise} options.save
 * @param {(value) => string|null} [options.validate] - error message or null
 * @param {number} [options.delay=700]
 * @returns {{ state: 'idle'|'saving'|'saved'|'error', error: string|null }}
 */
export const useAutoSave = (value, { isDirty, save, validate, delay = 700 }) => {
  const { t } = useTranslation();
  const tRef = useRef(t);
  tRef.current = t;
  const [status, setStatus] = useState({ state: 'idle', error: null });
  const saveRef = useRef(save);
  saveRef.current = save;
  const validateRef = useRef(validate);
  validateRef.current = validate;
  const key = JSON.stringify(value);

  useEffect(() => {
    if (!isDirty) return undefined;
    const error = validateRef.current?.(value) || null;
    if (error) {
      setStatus({ state: 'error', error });
      return undefined;
    }
    const timer = setTimeout(async () => {
      setStatus({ state: 'saving', error: null });
      try {
        await saveRef.current(value);
        setStatus({ state: 'saved', error: null });
      } catch (err) {
        logger.error('Auto-save failed', err);
        setStatus({ state: 'error', error: userErrorMessage(err, tRef.current, 'settings.saveError') });
      }
    }, delay);
    return () => clearTimeout(timer);
    // `key` stands for `value`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, isDirty, delay]);

  // "Saved" fades back to idle
  useEffect(() => {
    if (status.state !== 'saved') return undefined;
    const timer = setTimeout(() => setStatus({ state: 'idle', error: null }), 2000);
    return () => clearTimeout(timer);
  }, [status.state]);

  return status;
};
