import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getFunctions } from 'firebase/functions';

const firebaseConfig = {
  // Use mock config or env vars in production
  apiKey: "mock-api-key",
  authDomain: "vitalflow-mock.firebaseapp.com",
  databaseURL: "https://vitalflow-mock-default-rtdb.firebaseio.com",
  projectId: "vitalflow-mock",
  storageBucket: "vitalflow-mock.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:mock123456789"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);
export const firestore = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);

// Helper for Realtime Database
export const safeWrite = async (ref: any, data: any) => {
  // Try writing, but silently fail in mock mode if rules block it
  try {
    const { set } = await import('firebase/database');
    await set(ref, data);
  } catch (error) {
    console.warn("Firebase mock write skipped:", error);
  }
};
