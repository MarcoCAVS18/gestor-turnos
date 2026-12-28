// src/hooks/useSecondVisaRule.js
// Which rule the 2nd-visa goal follows (88 days until 28 Feb 2027, or 120) and
// how to change it. Only the user changes it, never the app.

import { useCallback } from 'react';
import { useApp } from '../contexts/AppContext';
import { SECOND_VISA_RULES } from '../services/australia88Service';
import logger from '../utils/logger';

export const useSecondVisaRule = () => {
  const { australia88SecondVisaRule, savePreferences } = useApp();
  const rule = australia88SecondVisaRule || SECOND_VISA_RULES.NEW;

  const setRule = useCallback((value) => {
    if (value === rule) return;
    savePreferences({ australia88SecondVisaRule: value }).catch((err) =>
      logger.error('Error saving second visa rule:', err)
    );
  }, [rule, savePreferences]);

  return { rule, setRule };
};
