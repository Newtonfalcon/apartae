// src/lib/firebase/client.js
import { getApps, initializeApp } from "firebase/app";
import { getAuth, initializeAuth, inMemoryPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Only the values Firebase Auth actually needs. measurementId and storageBucket are optional.
export const isFirebaseClientConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId
);

// The browser keeps Firebase credentials in memory only. The long-lived login is the
// HTTP-only session cookie issued by /api/auth/session, so no tokens sit in localStorage.
function createAuth(app) {
  try {
    return initializeAuth(app, { persistence: inMemoryPersistence });
  } catch {
    return getAuth(app); // already initialised (e.g. after hot reload)
  }
}

export function getFirebaseClient() {
  if (!isFirebaseClientConfigured) return null;

  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  return {
    app,
    auth: createAuth(app),
    db: getFirestore(app),
  };
}