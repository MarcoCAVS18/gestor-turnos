// src/hooks/useSpecifiedWorkIssues.js
// F-3: eligible jobs whose postcode + industry don't count as specified work
// for the user's subclass, or lack the data to check (see getSpecifiedWorkIssues).

import { useMemo } from 'react';
import { useApp } from '../contexts/AppContext';
import { getSpecifiedWorkIssues } from '../data/specifiedWorkPostcodes';

export const useSpecifiedWorkIssues = () => {
  const { works, australia88Subclass } = useApp();
  return useMemo(() => getSpecifiedWorkIssues(works || [], australia88Subclass), [works, australia88Subclass]);
};
