// src/lib/firebase/auth.js
import { getFirebaseClient } from "./client";

// Resolved once, so the Auth instance (and its in-memory persistence) is created a single time.
let cachedAuth;

export function getFirebaseAuth() {
  if (cachedAuth === undefined) cachedAuth = getFirebaseClient()?.auth ?? null;
  return cachedAuth;
}