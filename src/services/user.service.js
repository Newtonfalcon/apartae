// src/services/user.service.js
// Server-only Firestore operations for user profiles (Firebase Admin SDK).
import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdmin } from "@/lib/firebase/admin";
import { AuthError } from "@/lib/auth/errors";
import { isRole } from "@/lib/auth/roles";

const COLLECTION = "users";

function admin() {
  const a = getFirebaseAdmin();
  if (!a) throw new AuthError("not-configured", "Authentication is not configured on the server.", 503);
  return a;
}

// Only fields that are safe to send to the browser.
export function toPublicUser(profile) {
  return {
    uid: profile.uid,
    fullName: profile.fullName,
    email: profile.email,
    photoURL: profile.photoURL ?? null,
    role: profile.role,
    emailVerified: Boolean(profile.emailVerified),
    accountStatus: profile.accountStatus,
  };
}

function cleanName(name, email) {
  const trimmed = typeof name === "string" ? name.trim().slice(0, 80) : "";
  return trimmed.length >= 2 ? trimmed : email.split("@")[0].slice(0, 80);
}

export const userService = {
  async getProfile(uid) {
    const snap = await admin().db.collection(COLLECTION).doc(uid).get();
    return snap.exists ? snap.data() : null;
  },

  // Idempotent. The role is NEVER taken from the client: new profiles are always "guest".
  // `decoded` is a token verified by Firebase Admin, so name/email/verified are trustworthy.
  // `syncVerified` should only be true for a freshly issued ID token.
  async ensureProfile(decoded, { syncVerified = false } = {}) {
    if (!decoded.email) throw new AuthError("no-email", "This account has no email address.", 400);
    const ref = admin().db.collection(COLLECTION).doc(decoded.uid);

    const data = {
      uid: decoded.uid,
      fullName: cleanName(decoded.name, decoded.email),
      email: decoded.email.toLowerCase(),
      photoURL: decoded.picture ?? null,
      role: "guest",
      emailVerified: Boolean(decoded.email_verified),
      accountStatus: "active",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    try {
      await ref.create(data); // fails if the document already exists: no duplicates, no overwrites
    } catch (err) {
      const exists = err?.code === 6 || err?.code === "already-exists";
      if (!exists) throw err;
    }

    const snap = await ref.get();
    const profile = snap.data();
    if (syncVerified) {
      // A fresh ID token is trustworthy: mirror verification state and any completed email change.
      const updates = {};
      if (Boolean(decoded.email_verified) !== Boolean(profile.emailVerified)) updates.emailVerified = Boolean(decoded.email_verified);
      if (decoded.email.toLowerCase() !== profile.email) updates.email = decoded.email.toLowerCase();
      if (Object.keys(updates).length) {
        await ref.update({ ...updates, updatedAt: FieldValue.serverTimestamp() });
        Object.assign(profile, updates);
      }
    }
    return profile;
  },

  // Name changes go through the server so Firebase Auth and Firestore stay in sync.
  async updateFullName(uid, fullName) {
    const { auth, db } = admin();
    const ref = db.collection(COLLECTION).doc(uid);
    await ref.update({ fullName, updatedAt: FieldValue.serverTimestamp() });
    await auth.updateUser(uid, { displayName: fullName });
    return toPublicUser((await ref.get()).data());
  },

  async updatePhotoURL(uid, photoURL) {
    const { auth, db } = admin();
    const ref = db.collection(COLLECTION).doc(uid);
    await ref.update({ photoURL, updatedAt: FieldValue.serverTimestamp() });
    await auth.updateUser(uid, { photoURL });
    return toPublicUser((await ref.get()).data());
  },

  // Reads the real verification state from Firebase Auth and mirrors it into the profile.
  async syncEmailVerified(profile) {
    const { auth, db } = admin();
    const record = await auth.getUser(profile.uid);
    if (record.emailVerified !== Boolean(profile.emailVerified)) {
      await db.collection(COLLECTION).doc(profile.uid).update({
        emailVerified: record.emailVerified,
        updatedAt: FieldValue.serverTimestamp(),
      });
    }
    return { ...profile, emailVerified: record.emailVerified };
  },

  // Role changes happen only here (or via scripts/set-role.mjs), never from client requests.
  async setRole(actor, uid, role) {
    if (!actor || actor.role !== "admin" || actor.accountStatus !== "active") {
      throw new AuthError("forbidden", "Only administrators can change roles.", 403);
    }
    if (!isRole(role)) throw new AuthError("invalid-role", "Unknown role.", 400);
    const { auth, db } = admin();
    await db.collection(COLLECTION).doc(uid).update({ role, updatedAt: FieldValue.serverTimestamp() });
    await auth.setCustomUserClaims(uid, { role }); // used by Firestore rules for admin checks
    await auth.revokeRefreshTokens(uid); // forces re-authentication so old sessions cannot outlive a demotion
  },
};