// src/contexts/AuthContext.jsx

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signInWithCredential,
  getRedirectResult
} from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { Capacitor } from '@capacitor/core';
import { auth, db, functions } from '../services/firebase';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { uploadProfilePhoto, deleteProfilePhoto, getDefaultProfilePhoto } from '../services/profilePhotoService';
import { hasProfanity } from '../utils/profanityFilter';
import logger from '../utils/logger';
import i18n from '../i18n';
import { toSupportedLanguage } from '../utils/language';
import { setSessionHint } from '../utils/sessionHint';

// Settings for a new user doc. language = what i18next detected (browser or
// the language picked on the landing), so emails go out in it from day one.
const initialSettings = () => ({
  defaultDiscount: 15,
  primaryColor: '#EC4899',
  language: toSupportedLanguage(i18n.language),
});

// Create context
const AuthContext = createContext();

// Custom hook to use context
export const useAuth = () => {
  return useContext(AuthContext);
};

// Context provider
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [, setUserRevision] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profilePhotoURL, setProfilePhotoURL] = useState(getDefaultProfilePhoto());
  const [resetAttempts, setResetAttempts] = useState({});
  const [isLocked, setIsLocked] = useState(false);

  // Register user
  const signup = async (email, password, displayName) => {
    try {
      setError('');
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update profile with displayName
      await updateProfile(userCredential.user, { displayName });
      
      // Create user document in Firestore
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        email,
        displayName,
        createdAt: new Date(),
        settings: initialSettings()
      });

      // Branded verification email (Cloud Function + Resend). Not awaited: a
      // failure must not block signup. A verified email is what lets the
      // backend safely match an existing Stripe customer by email.
      httpsCallable(functions, 'sendVerificationEmail')({})
        .catch((err) => logger.warn('Verification email not sent:', err));

      return userCredential.user;
    } catch (error) {
      logger.error('Signup error:', error);
      setError('Error creating account. Please try again.');
      throw error;
    }
  };

  // Sign in with email and password
  const login = async (email, password) => {
    try {
      setError('');
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (error) {
      logger.error('Login error:', error);
      setError('Incorrect email or password.');
      throw error;
    }
  };
  
  // Builds a configured Google provider (shared between popup and redirect flows)
  const buildGoogleProvider = () => {
    const provider = new GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');
    provider.setCustomParameters({ prompt: 'select_account' });
    return provider;
  };

  // Sign in with Google.
  // On native iOS/Android: WebView blocks signInWithPopup, so we force signInWithRedirect.
  // The redirect result is handled by the getRedirectResult useEffect below.
  // On web: tries signInWithPopup first, falls back to signInWithRedirect if sessionStorage
  // is blocked (Safari ITP, incognito strict mode, etc.).
  const loginWithGoogle = async () => {
    setError('');
    const provider = buildGoogleProvider();

    // Native app — use native Google Sign-In plugin (bypasses WebView CORS restrictions)
    if (Capacitor.isNativePlatform()) {
      const { GoogleSignIn } = await import('@capawesome/capacitor-google-sign-in');
      await GoogleSignIn.initialize({
        clientId: process.env.REACT_APP_GOOGLE_WEB_CLIENT_ID,
      });
      const googleUser = await GoogleSignIn.signIn();
      // The plugin returns the token inside the `authentication` object.
      // googleUser.idToken is undefined; use googleUser.authentication.idToken instead.
      const idToken = googleUser?.authentication?.idToken ?? googleUser?.idToken;
      if (!idToken) throw new Error('Google Sign-In did not return an ID token.');
      const credential = GoogleAuthProvider.credential(idToken);
      const result = await signInWithCredential(auth, credential);

      // Create Firestore document on first Google sign-in (mirrors web popup flow)
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', result.user.uid), {
          email: result.user.email,
          displayName: result.user.displayName || 'User',
          createdAt: new Date(),
          signupMethod: 'google',
          settings: initialSettings()
        });
      }
      return result.user;
    }

    try {
      const result = await signInWithPopup(auth, provider);

      // Create Firestore document on first Google sign-in
      const userDoc = await getDoc(doc(db, 'users', result.user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', result.user.uid), {
          email: result.user.email,
          displayName: result.user.displayName || 'User',
          createdAt: new Date(),
          signupMethod: 'google',
          settings: initialSettings()
        });
      }

      return result.user;
    } catch (error) {
      // Browsers that block sessionStorage (Safari ITP, strict incognito) throw
      // "Unable to save initial state" or auth/web-storage-unsupported.
      // Fall back to full-page redirect — result is handled by getRedirectResult.
      const isStorageError =
        error.code === 'auth/web-storage-unsupported' ||
        error.message?.includes('Unable to save initial state') ||
        error.message?.includes('sessionStorage is inaccessible');

      if (isStorageError) {
        logger.warn('sessionStorage blocked — falling back to signInWithRedirect');
        await signInWithRedirect(auth, provider);
        return; // Page will redirect; execution stops here
      }

      // All other errors
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
        setError('Sign in was cancelled. Please try again.');
      } else if (error.code === 'auth/popup-blocked') {
        setError('Popup was blocked by the browser. Please allow popups for this site and try again.');
      } else if (error.code === 'auth/unauthorized-domain') {
        setError('This domain is not authorized for Google Sign-In. Please contact support.');
      } else if (error.message?.includes('Cross-Origin-Opener')) {
        setError('Browser blocked the Google sign-in window. Please check your popup blocker settings and try again.');
      } else {
        setError('Could not sign in with Google. Please try again.');
      }
      throw error;
    }
  };

  // Sign out
  const logout = async () => {
    try {
      setError('');
      await signOut(auth);
    } catch (error) {
      logger.error('Logout error:', error);
      setError('Error signing out. Please try again.');
      throw error;
    }
  };

  // Reset password — sends branded email via Cloud Function (Resend)
  const resetPassword = async (email) => {
    const now = Date.now();
    const lastAttempt = resetAttempts[email] || 0;
    const COOLDOWN_MS = 60000; // 1 minute

    if (now - lastAttempt < COOLDOWN_MS) {
      const remainingSeconds = Math.ceil((COOLDOWN_MS - (now - lastAttempt)) / 1000);
      const errorMsg = `Please wait ${remainingSeconds} seconds before requesting another password reset`;
      setError(errorMsg);
      throw new Error(errorMsg);
    }

    setResetAttempts(prev => ({ ...prev, [email]: now }));

    try {
      setError('');
      const fn = httpsCallable(functions, 'sendPasswordResetEmailCustom');
      await fn({ email });
    } catch (error) {
      logger.error('Password reset error:', error);
      setError('Error sending reset email. Please try again.');
      throw error;
    }
  };

  // Send verification email — sends branded email via Cloud Function (Resend)
  const sendVerificationEmail = async () => {
    try {
      setError('');
      const fn = httpsCallable(functions, 'sendVerificationEmail');
      await fn({});
    } catch (error) {
      logger.error('Send verification email error:', error);
      setError('Error sending verification email. Please try again.');
      throw error;
    }
  };

  // Re-read the signed-in user from Firebase (e.g. after the email was
  // verified elsewhere). The User object is mutated in place, so a revision
  // bump makes consumers re-render with the fresh fields.
  const refreshUser = async () => {
    if (!auth.currentUser) return null;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setCurrentUser(auth.currentUser);
    setUserRevision((n) => n + 1);
    return auth.currentUser;
  };

  // Get user data
  const getUserData = async (userId) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        return userDoc.data();
      } else {
        return null;
      }
    } catch (error) {
      logger.error('Get user data error:', error);
      setError('Error loading user data. Please try again.');
      throw error;
    }
  };

  // Update user name
  const updateUserName = async (displayName) => {
    try {
      setError('');

      // Validate there is a user and a valid displayName
      if (!currentUser) throw new Error('No logged in user');
      if (!displayName.trim()) throw new Error('Name cannot be empty');
      if (hasProfanity(displayName)) throw new Error('Please choose an appropriate name');

      // Update displayName in Firebase Auth
      await updateProfile(currentUser, { displayName });

      // Update in Firestore as well
      const userDocRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userDocRef, {
        displayName,
        updatedAt: new Date()
      });

      setCurrentUser({...currentUser, displayName});

      return true;
    } catch (error) {
      logger.error('Update name error:', error);
      setError('Error updating name. Please try again.');
      throw error;
    }
  };

  // Update profile photo
  const updateProfilePhoto = async (file) => {
    try {
      setError('');

      if (!currentUser) throw new Error('No logged in user');

      // Upload image to Storage and get URL
      const photoURL = await uploadProfilePhoto(currentUser.uid, file);

      // Update in Firebase Auth
      await updateProfile(currentUser, { photoURL });

      // Update in Firestore
      const userDocRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userDocRef, {
        photoURL,
        updatedAt: new Date()
      });

      // Update local state
      setProfilePhotoURL(photoURL);
      setCurrentUser({...currentUser, photoURL});

      return photoURL;
    } catch (error) {
      logger.error('Update photo error:', error);
      setError('Error updating profile photo. Please try again.');
      throw error;
    }
  };

  // Remove profile photo
  const removeProfilePhoto = async () => {
    try {
      setError('');

      if (!currentUser) throw new Error('No logged in user');

      // Use profilePhotoURL from state as fallback (might be loaded from Firestore)
      const currentPhotoURL = currentUser.photoURL || profilePhotoURL;
      const defaultPhoto = getDefaultProfilePhoto();

      // If no photo or is already default, do nothing
      if (!currentPhotoURL || currentPhotoURL === defaultPhoto || currentPhotoURL.includes('logo.svg')) {
        return;
      }
  
      // Delete from Storage using => URL
      await deleteProfilePhoto(currentPhotoURL);
  
      // Update in Firebase Auth to null (use auth.currentUser to ensure valid Firebase user)
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL: null });
      }
  
      // Update in Firestore
      const userDocRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userDocRef, {
        photoURL: null,
        updatedAt: new Date()
      });
  
      // Force reload user state to get updated URL
      if (auth.currentUser) {
        await auth.currentUser.reload();
      }
      const updatedUser = auth.currentUser;

      // Revert to default logo and update state
      setProfilePhotoURL(defaultPhoto);
      setCurrentUser(updatedUser); // Use updated user
  
      return true;
    } catch (error) {
      logger.error('Remove photo error:', error);
      setError('Error removing profile photo. Please try again.');
      throw error;
    }
  };

  // Load user profile photo
  const loadProfilePhoto = async (user) => {
    try {
      if (!user) {
        setProfilePhotoURL(getDefaultProfilePhoto());
        return;
      }

      // First check if there is photoURL in Firebase Auth
      if (user.photoURL && user.photoURL.trim() !== '') {
        setProfilePhotoURL(user.photoURL);
        return;
      }

      // If not, check in Firestore
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));

        if (userDoc.exists() && userDoc.data().photoURL && userDoc.data().photoURL.trim() !== '') {
          const photoURL = userDoc.data().photoURL;

          // Check if it's a default logo or a valid Storage URL
          if (photoURL.startsWith('/assets/SVG/logo.svg') || photoURL.startsWith('http')) {
            // It's a default logo or a valid URL, use it
            setProfilePhotoURL(photoURL);
          } else {
            // It might be an old Storage URL that no longer exists, use default
            logger.warn('Profile photo URL appears to be invalid, using default logo');
            setProfilePhotoURL(getDefaultProfilePhoto());
          }
        } else {
          setProfilePhotoURL(getDefaultProfilePhoto());
        }
      } catch (firestoreError) {
        // If there's any Firestore error, use default photo
        logger.warn('Error accessing Firestore for profile photo, using default:', firestoreError);
        setProfilePhotoURL(getDefaultProfilePhoto());
      }
    } catch (error) {
      // If there's any Storage-related error, use default photo
      logger.error('Error loading profile photo, using default logo:', error);

      // Log => specific error for debugging
      if (error.code === 'storage/unauthorized') {
        logger.error('Storage access unauthorized. Check Storage rules.');
      } else if (error.code === 'storage/object-not-found') {
        logger.warn('Profile photo file not found in Storage, using default logo.');
      } else if (error.message && error.message.includes('Missing or insufficient permissions')) {
        logger.warn('Storage permissions issue. Using default profile photo.');
      }

      // Always set to default photo on error to prevent blocking => app
      setProfilePhotoURL(getDefaultProfilePhoto());
    }
  };

  // Biometric lock is only triggered at initial login (Login page).
  // No background/foreground auto-lock: for a shift tracker app, locking mid-session
  // would be disruptive. The OS device lock screen provides security at the OS level.

  // Handle the result when Google redirects back after signInWithRedirect.
  // On native, we use the GoogleAuth plugin (signInWithCredential) — no redirect needed.
  // Skipping getRedirectResult on native prevents Firebase from loading gapi.js,
  // which would fail with CORS errors from capacitor://localhost.
  useEffect(() => {
    if (Capacitor.isNativePlatform()) return;
    getRedirectResult(auth)
      .then(async (result) => {
        if (!result?.user) return;
        const userDoc = await getDoc(doc(db, 'users', result.user.uid));
        if (!userDoc.exists()) {
          await setDoc(doc(db, 'users', result.user.uid), {
            email: result.user.email,
            displayName: result.user.displayName || 'User',
            createdAt: new Date(),
            signupMethod: 'google',
            settings: initialSettings()
          });
        }
      })
      .catch((err) => {
        logger.error('Google redirect result error:', err);
      });
  }, []);

  // Monitor authentication state changes
  useEffect(() => {
    // During pre-rendering (scripts/prerender.js uses headless Chrome with this
    // custom user agent), Firebase requests are blocked to prevent hangs.
    // Skip auth loading immediately so the page renders its unauthenticated state.
    if (navigator.userAgent === 'OraryPrerender') {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setSessionHint(!!user);
      setCurrentUser(user);
      loadProfilePhoto(user);
      // Read the `admin` custom claim (set server-side via Admin SDK) to gate
      // the admin panel. Claims can't be forged by the client.
      if (user) {
        try {
          const tokenResult = await user.getIdTokenResult();
          setIsAdmin(tokenResult.claims.admin === true);
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    isAdmin,
    loading,
    error,
    profilePhotoURL,
    isLocked,
    lockApp: () => setIsLocked(true),
    unlockApp: () => setIsLocked(false),
    signup,
    login,
    loginWithGoogle,
    logout,
    resetPassword,
    sendVerificationEmail,
    refreshUser,
    getUserData,
    updateUserName,
    updateProfilePhoto,
    removeProfilePhoto
  };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div className="hidden">Loading authentication state...</div> 
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};

export default AuthProvider;