// src/hooks/useGreeting.js
// "Good morning, Marco 🦊": greeting by time of day with the user's first name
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

  const name = currentUser?.displayName?.split(' ')[0]
    || (currentUser?.email ? currentUser.email.split('@')[0] : '');

  const hour = new Date().getHours();
  const part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  // With a name: "¡Buenos días, Marco!"; without: the plain greeting
  const greeting = name
    ? t(`dashboard.today.greeting.${part}`, { name })
    : t(`dashboard.welcome.greeting_${part}`).replace(/,\s*$/, '');

  return { greeting, emoji: getDailyEmoji() };
};
