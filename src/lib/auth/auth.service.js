// src/lib/auth/auth.service.js
// Browser-side authentication using the Firebase client SDK + the server session endpoints.
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  verifyBeforeUpdateEmail,
} from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase/auth";

export class AuthServiceError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "AuthServiceError";
    this.code = code;
  }
}

const MESSAGES = {
  "auth/invalid-credential": "The email or password is incorrect.",
  "auth/wrong-password": "The email or password is incorrect.",
  "auth/user-not-found": "The email or password is incorrect.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/email-already-in-use": "An account with this email already exists. Log in or reset your password.",
  "auth/weak-password": "Choose a stronger password with at least 8 characters.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "auth/network-request-failed": "Network problem. Check your connection and try again.",
  "auth/user-disabled": "This account has been disabled. Contact support.",
  "auth/popup-closed-by-user": "The Google window was closed before sign-in finished.",
  "auth/cancelled-popup-request": "The Google window was closed before sign-in finished.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups for this site and try again.",
  "auth/account-exists-with-different-credential": "An account with this email already exists. Log in with your email and password instead.",
  "auth/unauthorized-domain": "This domain is not authorised for sign-in yet. Add it in the Firebase console.",
  "auth/operation-not-allowed": "This sign-in method is not enabled yet. Enable it in the Firebase console.",
  "auth/requires-recent-login": "Please log in again to continue.",
};

export function getAuthErrorMessage(err) {
  if (err instanceof AuthServiceError) return err.message;
  return MESSAGES[err?.code] ?? "Something went wrong. Please try again.";
}

function requireAuth() {
  const auth = getFirebaseAuth();
  if (!auth) throw new AuthServiceError("not-configured", "Sign-in is not available yet because Firebase is not configured.");
  return auth;
}

// Sends a fresh ID token to the server, which verifies it and sets the HTTP-only cookie.
async function establishSession(firebaseUser) {
  const idToken = await firebaseUser.getIdToken(true);
  const res = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ idToken }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new AuthServiceError("session-failed", data.message ?? "We could not start your session. Please try again.");
  return data.user;
}

const verificationSettings = () => ({ url: `${window.location.origin}/login` });

export async function registerWithEmail({ fullName, email, password }) {
  const auth = requireAuth();
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(user, { displayName: fullName });

  let verificationEmailSent = true;
  try {
    await sendEmailVerification(user, verificationSettings());
  } catch {
    verificationEmailSent = false; // account exists; the verify page offers a resend
  }

  try {
    const profile = await establishSession(user);
    return { user: profile, verificationEmailSent };
  } catch {
    throw new AuthServiceError("session-failed", "Your account was created, but we could not sign you in. Please log in.");
  }
}

export async function loginWithEmail({ email, password }) {
  const auth = requireAuth();
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  return establishSession(user);
}

export async function loginWithGoogle() {
  const auth = requireAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const { user } = await signInWithPopup(auth, provider);
  return establishSession(user);
}

// Always resolves quietly for unknown emails so the form cannot be used to discover accounts.
export async function requestPasswordReset(email) {
  const auth = requireAuth();
  try {
    await sendPasswordResetEmail(auth, email, verificationSettings());
  } catch (err) {
    if (err?.code === "auth/user-not-found" || err?.code === "auth/invalid-email") return;
    throw err;
  }
}

export function getClientUser() {
  return getFirebaseAuth()?.currentUser ?? null;
}

export async function resendVerificationEmail() {
  const user = getClientUser();
  if (!user) {
    throw new AuthServiceError("no-client-user", "For security, log in again to resend the verification email.");
  }
  await sendEmailVerification(user, verificationSettings());
}

export async function signOutEverywhere() {
  try {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
  } finally {
    const auth = getFirebaseAuth();
    if (auth) await firebaseSignOut(auth).catch(() => {});
  }
}
// Firebase's secure email change: re-authenticate with the current password, then Firebase emails a
// verification link to the NEW address. The email only changes after that link is opened.
export async function requestEmailChange({ currentEmail, password, newEmail }) {
  const auth = requireAuth();
  const { user } = await signInWithEmailAndPassword(auth, currentEmail, password);
  await verifyBeforeUpdateEmail(user, newEmail, verificationSettings());
}
