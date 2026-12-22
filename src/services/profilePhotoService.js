// src/services/profilePhotoService.js

import { storage } from './firebase';
import { ref, getDownloadURL, deleteObject, uploadBytesResumable } from 'firebase/storage';
import logger from '../utils/logger';
import { AppError } from '../utils/userError';

/**
 * Uploads a profile photo to Firebase Storage
 * @param {string} userId - User ID
 * @param {File} file - Image file
 * @returns {Promise<string>} - URL of the uploaded image
 */
export const uploadProfilePhoto = async (userId, file) => {
  try {
    // Validate file type - only allow specific image formats
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      throw new AppError('settings.profile.photoInvalidType');
    }

    // Validate file extension
    const fileExtension = file.name.split('.').pop().toLowerCase();
    const validExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    if (!validExtensions.includes(fileExtension)) {
      throw new AppError('settings.profile.photoInvalidType');
    }

    // Validate max size (5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      throw new AppError('settings.profile.photoTooLarge');
    }

    // Create reference in Storage
    const timestamp = Date.now();
    const fileName = `profile_${timestamp}.${fileExtension}`;
    const storagePath = `profile-photos/${userId}/${fileName}`;
    const storageRef = ref(storage, storagePath);

    // Metadata for the file
    const metadata = {
      contentType: file.type,
      customMetadata: {
        userId: userId,
        uploadedAt: new Date().toISOString()
      }
    };

    // Upload file with metadata
    const uploadTask = uploadBytesResumable(storageRef, file, metadata);

    // Wait for upload to finish
    await new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        () => {
          // Upload progress (optional for future progress bar)
        },
        (error) => {
          reject(error);
        },
        () => {
          resolve();
        }
      );
    });

    // Get download URL
    const downloadURL = await getDownloadURL(storageRef);

    return downloadURL;
  } catch (error) {
    logger.error('Error uploading profile photo:', error);
    throw error;
  }
};

/**
 * Deletes the user's profile photo from the URL
 * @param {string} photoURL - URL of the profile photo to delete
 */
export const deleteProfilePhoto = async (photoURL) => {
  // If there is no URL or it's the default logo, nothing to do
  if (!photoURL || photoURL.includes('logo.svg')) {
    return;
  }

  // Skip external URLs (Google, Facebook, etc.) - not stored in Firebase Storage
  if (photoURL.includes('googleusercontent.com') || 
      photoURL.includes('facebook.com') || 
      photoURL.includes('twimg.com') ||
      !photoURL.includes('firebasestorage.googleapis.com')) {
    logger.info('Skipping deletion of external profile photo:', photoURL);
    return;
  }

  try {
    // Get the reference of the file from the URL
    const storageRef = ref(storage, photoURL);
    await deleteObject(storageRef);
  } catch (error) {
    // If the file is not found, it may have already been deleted.
    if (error.code === 'storage/object-not-found') {
      logger.warn('Profile photo not found in Storage, possibly already deleted:', photoURL);
    } else if (error.code === 'storage/invalid-url') {
      logger.warn('Invalid Storage URL, possibly external photo:', photoURL);
    } else {
      logger.error('Error deleting profile photo:', error);
      throw error;
    }
  }
};

/**
 * Gets the URL of the default profile photo (logo)
 * @returns {string} - URL of the default logo
 */
export const getDefaultProfilePhoto = () => {
  return '/assets/SVG/logo.svg';
};