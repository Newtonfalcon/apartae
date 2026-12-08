// src/services/wishlist.service.js
// Server-only wishlist: users/{uid}/wishlist/{propertyId} with { propertyId, createdAt }.
// The document id is the propertyId, so a property can only be saved once.
import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdmin } from "@/lib/firebase/admin";
import { AuthError } from "@/lib/auth/errors";

function col(uid) {
  const admin = getFirebaseAdmin();
  if (!admin) throw new AuthError("not-configured", "The service is not configured on the server.", 503);
  return admin.db.collection("users").doc(uid).collection("wishlist");
}

export const wishlistService = {
  async list(uid) {
    const snap = await col(uid).get();
    return snap.docs
      .map((d) => ({ propertyId: d.id, createdAt: d.data().createdAt?.toMillis?.() ?? 0 }))
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((d) => d.propertyId);
  },

  // Aggregation count: one billed read however many items are saved.
  async count(uid) {
    return (await col(uid).count().get()).data().count;
  },

  async add(uid, propertyId) {
    try {
      await col(uid).doc(propertyId).create({ propertyId, createdAt: FieldValue.serverTimestamp() });
    } catch (err) {
      if (!(err?.code === 6 || err?.code === "already-exists")) throw err; // already saved: nothing to do
    }
  },

  async remove(uid, propertyId) {
    await col(uid).doc(propertyId).delete();
  },
};