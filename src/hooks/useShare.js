// src/hooks/useShare.js

import { useState, useCallback } from 'react';
import { shareWorkNative } from '../services/shareService';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import logger from '../utils/logger';
import { userErrorMessage } from '../utils/userError';

export const useShare = () => {
  const { currentUser } = useAuth();
  const { t } = useTranslation();
  const [sharing, setSharing] = useState({});
  const [messages, setMessages] = useState({});

  const shareWork = useCallback(async (work) => {
    if (!currentUser || !work) {
      logger.error('Cannot share: missing currentUser or work', { currentUser: !!currentUser, work: !!work });
      return;
    }

    try {
      setSharing(prev => ({ ...prev, [work.id]: true }));
      setMessages(prev => ({ ...prev, [work.id]: '' }));

      await shareWorkNative(currentUser.uid, work);

    } catch (error) {
      logger.error('Error sharing work:', error);
      setMessages(prev => ({
        ...prev,
        [work.id]: userErrorMessage(error, t, 'sharedWork.errors.shareFailed')
      }));

      setTimeout(() => {
        setMessages(prev => ({ ...prev, [work.id]: '' }));
      }, 5000);
    } finally {
      setSharing(prev => ({ ...prev, [work.id]: false }));
    }
  }, [currentUser, t]);

  return {
    sharing,
    messages,
    shareWork
  };
};