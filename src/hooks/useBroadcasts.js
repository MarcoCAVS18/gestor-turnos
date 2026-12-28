// src/hooks/useBroadcasts.js
// The live notices from the admin, or null until they arrive.

import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { subscribeToBroadcasts } from '../services/broadcastService';

export const useBroadcasts = () => {
  const { currentUser } = useAuth();
  const uid = currentUser?.uid;
  const [broadcasts, setBroadcasts] = useState(null);

  useEffect(() => {
    if (!uid) return undefined;
    return subscribeToBroadcasts(setBroadcasts);
  }, [uid]);

  return broadcasts;
};
