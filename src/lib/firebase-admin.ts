// src/lib/firebase-admin.ts
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getStorage } from 'firebase-admin/storage';

/**
 * Storage bucket accessed with the service account, so the public Storage rules can stay
 * closed. Set up on first use, so builds don't need the credentials.
 */
export function getStorageBucket() {
  if (!getApps().length) {
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!serviceAccount) {
      throw new Error('FIREBASE_SERVICE_ACCOUNT is not set. It must hold the service account key JSON.');
    }

    initializeApp({
      credential: cert(JSON.parse(serviceAccount)),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
  }

  return getStorage().bucket();
}
