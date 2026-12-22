// src/services/shareService.js

import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  addDoc,
  collection
} from 'firebase/firestore';
import { db } from './firebase';
import { AppError } from '../utils/userError';
import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';

/**
 * Generates a cryptographically secure token to share a work
 * @returns {string}
 */
const generateShareToken = () => {
  const array = new Uint8Array(24);
  crypto.getRandomValues(array);
  return Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
};

/**
 * Cleans and validates work data before sharing
 * @param {Object} work - Data of the work to share
 * @returns {Object} - Clean work data
 */
const cleanWorkData = (work) => {
  const cleanData = {};
  
  // Mandatory fields with default values
  cleanData.name = work.name || 'Unnamed Work';
  cleanData.description = work.description || '';
  cleanData.color = work.color || '#EC4899'; // Default color
  
  // For traditional works - include base rate
  if (work.baseRate !== undefined && work.baseRate !== null) {
    cleanData.baseRate = work.baseRate;
  }
  
  // For traditional works - include ALL special rates
  if (work.rates && typeof work.rates === 'object') {
    cleanData.rates = {};
    
    if (work.rates.day !== undefined && work.rates.day !== null) {
      cleanData.rates.day = work.rates.day;
    }
    if (work.rates.afternoon !== undefined && work.rates.afternoon !== null) {
      cleanData.rates.afternoon = work.rates.afternoon;
    }
    if (work.rates.night !== undefined && work.rates.night !== null) {
      cleanData.rates.night = work.rates.night;
    }
    if (work.rates.saturday !== undefined && work.rates.saturday !== null) {
      cleanData.rates.saturday = work.rates.saturday;
    }
    if (work.rates.sunday !== undefined && work.rates.sunday !== null) {
      cleanData.rates.sunday = work.rates.sunday;
    }
    
    // If no valid rates, remove the rates object
    if (Object.keys(cleanData.rates).length === 0) {
      delete cleanData.rates;
    }
  }
  
  // For delivery works
  if (work.type === 'delivery') {
    cleanData.type = 'delivery';
    
    // Include platform if it exists
    if (work.platform) {
      cleanData.platform = work.platform;
    }
    
    // Include vehicle
    if (work.vehicle) {
      cleanData.vehicle = work.vehicle;
    }
    
    // For delivery, use avatarColor if it exists, otherwise use normal color
    if (work.avatarColor) {
      cleanData.color = work.avatarColor;
    }
    
    if (work.settings) {
      cleanData.settings = work.settings;
    }
  }
  return cleanData;
};

/**
 * Creates a link to share a work directly via email or messaging
 * @param {string} userId - ID of the user sharing
 * @param {Object} work - Data of the work to share
 * @returns {Promise<string>} - URL of the share link
 */
export const createShareLink = async (userId, work) => {
  try {
    if (!userId) {
      throw new Error('User ID is required to share work');
    }
    if (!work) {
      throw new Error('Work data is required to share');
    }

    const token = generateShareToken();

    // Clean work data to avoid undefined
    const cleanWork = cleanWorkData(work);

    // Create temporary document in Firestore with work data
    const shareDocRef = doc(db, 'shared_works', token);

    const shareData = {
      workData: cleanWork,
      sharedBy: userId,
      isPublic: true,
      createdAt: serverTimestamp(),
      expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48 hours
      active: true,
      usesCount: 0,
      usageLimit: 10
    };

    await setDoc(shareDocRef, shareData);

    // Share links must always use the public web URL — not capacitor://localhost or localhost:3000.
    // window.location.origin returns 'capacitor://localhost' on native, which is not a valid web URL.
    const APP_URL = process.env.REACT_APP_APP_URL || 'https://orary.app';
    const shareLink = `${APP_URL}/share/${token}`;

    return shareLink;

  } catch (error) {
    throw new AppError('sharedWork.errors.shareFailed', { cause: error });
  }
};

/**
 * Function to share work using native mobile device APIs
 * @param {string} userId - ID of the user sharing
 * @param {Object} work - Data of the work to share
 */
export const shareWorkNative = async (userId, work) => {
  try {
    
    // Generate share link
    const link = await createShareLink(userId, work);
    
    // Personalized text for sharing based on type
    let message;
    if (work.type === 'delivery') {
      message = `I'm sharing the details of my delivery work "${work.name}"!`;
      if (work.platform) {
        message += ` It's for ${work.platform}`;
      }
      if (work.vehicle) {
        message += ` using ${work.vehicle}`;
      }
    } else {
      message = `I'm sharing the details of my work "${work.name}"!`;
      if (work.baseRate) {
        message += ` With base rate of $${work.baseRate}/hour`;
      }
    }
    
    const shareText = `${message}\n\nVisit this link for more info:\n${link}`;

    // On native (iOS/Android), use @capacitor/share — navigator.share is NOT available in Capacitor WebView.
    // On web, fall back to Web Share API, then clipboard.
    if (Capacitor.isNativePlatform()) {
      try {
        await Share.share({
          title: `Work: ${work.name}`,
          text: message,
          url: link,
          dialogTitle: 'Share work', // Android only
        });
        return true;
      } catch (error) {
        // User cancelled the share sheet — treat as non-error
        const cancelled =
          error?.message === 'Share canceled' ||
          error?.message?.toLowerCase().includes('cancel') ||
          error?.message?.toLowerCase().includes('dismiss');
        return cancelled ? false : await copyToClipboard(shareText);
      }
    } else if (navigator.share) {
      try {
        await navigator.share({
          title: `Work: ${work.name}`,
          text: message,
          url: link
        });
        return true;
      } catch (error) {
        if (error.name !== 'AbortError') {
          return await copyToClipboard(shareText);
        }
        return false;
      }
    } else {
      // Fallback for browsers without Web Share API
      return await copyToClipboard(shareText);
    }
  } catch (error) {
    throw error;
  }
};

/**
 * Gets shared work data using the token
 * @param {string} token - Token of the shared link
 * @returns {Promise<Object|null>} - Shared work data or null if not exists/expired
 */
export const getSharedWork = async (token) => {
  try {
    
    const shareDocRef = doc(db, 'shared_works', token);
    const shareDoc = await getDoc(shareDocRef);
    
    if (!shareDoc.exists()) {
      throw new AppError('sharedWork.errors.notFound');
    }
    
    const data = shareDoc.data();
    
    // Check if the link is still active
    if (!data.active) {
      throw new AppError('sharedWork.errors.inactive');
    }
    
    // Check if it has expired
    const now = new Date();
    const expiresDate = data.expiresAt.toDate();
    
    if (now > expiresDate) {
      await setDoc(shareDocRef, { active: false, isPublic: false }, { merge: true });
      throw new AppError('sharedWork.errors.expired');
    }

    // Check usage limit
    if (data.usesCount >= data.usageLimit) {
      await setDoc(shareDocRef, { active: false, isPublic: false }, { merge: true });
      throw new AppError('sharedWork.errors.usageLimit');
    }
    
    
    return {
      workData: data.workData,
      token: token,
      sharedBy: data.sharedBy,
      usesCount: data.usesCount,
      _rawData: data // Preserved for acceptSharedWork to avoid duplicate read
    };
    
  } catch (error) {
    // The rules only let a link be read while it is active and in date, so a
    // denied read means the link is gone, inactive or expired.
    if (error?.code === 'permission-denied') throw new AppError('sharedWork.errors.notFound', { cause: error });
    throw error;
  }
};

/**
 * Accepts a shared work and adds it to the user profile
 * @param {string} userId - ID of the user accepting
 * @param {string} token - Token of the shared link
 * @param {Object} [prefetchedData] - Pre-fetched shared work data to avoid duplicate Firestore read
 * @returns {Promise<Object>} - Data of the added work
 */
export const acceptSharedWork = async (userId, token, prefetchedData = null) => {
  try {
    const shareDocRef = doc(db, 'shared_works', token);

    // Use pre-fetched data if available, otherwise fetch from Firestore
    let data;
    if (prefetchedData) {
      data = prefetchedData;
    } else {
      const shareDoc = await getDoc(shareDocRef);
      if (!shareDoc.exists()) {
        throw new AppError('sharedWork.errors.notFound');
      }
      data = shareDoc.data();
    }

    // Check that the user is not the same who shared it
    if (data.sharedBy === userId) {
      throw new AppError('sharedWork.errors.ownWork');
    }

    const userWorksRef = collection(db, 'works');

    const newWork = {
      ...data.workData,
      userId,
      // Preserve type from shared data; fall back to 'regular' for traditional works.
      // subscribeToNormalData filters where('type', '==', 'regular') so this field is
      // mandatory — without it the accepted work never appears in the user's list.
      type: data.workData?.type || 'regular',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      origin: 'shared',
      sourceToken: token
    };

    // Add the work — this is the critical operation
    const docRef = await addDoc(userWorksRef, newWork);

    // Increment usage count (non-critical, fire-and-forget).
    // Done separately so a Firestore permissions mismatch on shared_works
    // does not block the user from receiving the work.
    setDoc(shareDocRef, { usesCount: (data.usesCount || 0) + 1 }, { merge: true }).catch(() => {});

    return {
      id: docRef.id,
      ...newWork
    };

  } catch (error) {
    throw error;
  }
};

/**
 * Copies text to clipboard and shows a notification
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>} - true if copied successfully
 */
export const copyToClipboard = async (text) => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      // Use modern clipboard API
      await navigator.clipboard.writeText(text);
      
      // Show optional visual notification
      if (window.showToast) {
        window.showToast('Link copied to clipboard');
      } else {
      }
      
      return true;
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const result = document.execCommand('copy');
      document.body.removeChild(textArea);
      
      if (result) {
      }
      
      return result;
    }
  } catch (error) {
    return false;
  }
};