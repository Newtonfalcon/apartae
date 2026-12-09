// src/lib/server/db.js
// Shared Firestore (Admin SDK) access for server-only services.
import "server-only";
import { getFirebaseAdmin } from "@/lib/firebase/admin";
import { AuthError } from "@/lib/auth/errors";

export function getDb() {
  const admin = getFirebaseAdmin();
  if (!admin) throw new AuthError("not-configured", "The service is not configured on the server.", 503);
  return admin.db;
}

export const iso = (ts) => (ts?.toDate ? ts.toDate().toISOString() : typeof ts === "string" ? ts : null);

export function requireAdminActor(actor) {
  if (!actor || actor.role !== "admin" || actor.accountStatus !== "active") {
    throw new AuthError("forbidden", "Only administrators can do this.", 403);
  }
}