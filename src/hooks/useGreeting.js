// src/hooks/useGreeting.js
// "Good morning, Marco 🦊": greeting by time of day, the user's first name
// (or the part of the email before @) and an emoji that changes once a day.

import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';

// One is picked per calendar day
const DAILY_EMOJIS = [
  '😊', '😎', '🚀', '💪', '⭐', '🔥', '💻', '📊', '🎯', '🌟',
  '⚡', '🎉', '🏆', '💡', '🎨', '🌈', '🦋', '🌺', '🌸', '🍀',
  '🎵', '🎸', '🏄', '🌊', '🍕', '🦄', '🐬', '🌙', '☀️', '🌻',
  '🎃', '🦊', '🐧', '🌵', '🎲', '🏋️', '🧩', '🎭', '🛸', '🌍',
  '🦁', '🐉', '🎪', '🍉', '🥑', '🌮', '🎠', '🚂', '🏔️', '🌅',
  '🎑', '🌠', '🎆', '🎇', '🧨', '✨', '🎀', '🎁', '🎗️', '🏅',
  '🥇', '🏖️', '🏕️', '⛺', '🌄', '🌃', '🌆', '🌇', '🗻', '🌋',
  '🎢', '🎡', '💎', '🔮', '🧿', '🪄', '🎩', '🎰', '🎳',
];

export const getDailyEmoji = (now = new Date()) => {
  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  return DAILY_EMOJIS[dayOfYear % DAILY_EMOJIS.length];
};

export const useGreeting = () => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();

  const hour = new Date().getHours();
  const greeting = hour < 12
    ? t('dashboard.welcome.greeting_morning')
    : hour < 18
      ? t('dashboard.welcome.greeting_afternoon')
      : t('dashboard.welcome.greeting_evening');

  const name = currentUser?.displayName?.split(' ')[0]
    || (currentUser?.email ? currentUser.email.split('@')[0] : '');

  return { greeting, name, emoji: getDailyEmoji() };
};
