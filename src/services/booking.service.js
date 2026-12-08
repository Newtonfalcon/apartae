// src/services/booking.service.js
// Server-only, read-only guest booking access (Firebase Admin SDK).
// Guests never write bookings: status, price and ownership are controlled by trusted server code.
import "server-only";
import { cache } from "react";
import { getFirebaseAdmin } from "@/lib/firebase/admin";
import { AuthError } from "@/lib/auth/errors";

const COLLECTION = "bookings";

function db() {
  const admin = getFirebaseAdmin();
  if (!admin) throw new AuthError("not-configured", "The service is not configured on the server.", 503);
  return admin.db;
}

const iso = (ts) => (ts?.toDate ? ts.toDate().toISOString() : null);

// Plain, serialisable object containing only what a guest should see.
function toBooking(snap) {
  const d = snap.data();
  const createdAt = iso(d.createdAt);
  return {
    id: snap.id,
    reference: d.reference ?? `APT-${snap.id.slice(0, 6).toUpperCase()}`,
    propertySlug: d.propertySlug,
    propertyTitle: d.propertyTitle,
    propertyArea: d.propertyArea,
    checkIn: d.checkIn,
    checkOut: d.checkOut,
    guests: d.guests,
    nights: d.nights,
    nightlyPrice: d.nightlyPrice,
    serviceFee: d.serviceFee ?? 0,
    total: d.total,
    status: d.status,
    managedBy: d.managedBy === "host" ? "host" : "apartae",
    hostName: d.hostName ?? null,
    cancelReason: d.cancelReason ?? null,
    statusHistory: Array.isArray(d.statusHistory)
      ? d.statusHistory.map((e) => ({ status: e.status, at: iso(e.at) ?? e.at ?? null }))
      : null,
    createdAt,
    updatedAt: iso(d.updatedAt) ?? createdAt,
  };
}

const activity = (b) => b.updatedAt ?? b.createdAt ?? "";

export const bookingService = {
  // Only this guest's records are queried (single equality filter: no composite index needed).
  // Cached per request so a layout and a page can both call it for one read.
  listForGuest: cache(async (uid) => {
    const snap = await db().collection(COLLECTION).where("guestUid", "==", uid).limit(100).get();
    return snap.docs.map(toBooking).sort((a, b) => activity(b).localeCompare(activity(a))); // most recent activity first
  }),

  // Returns null for missing bookings AND for bookings owned by someone else.
  async getForGuest(uid, id) {
    const snap = await db().collection(COLLECTION).doc(id).get();
    if (!snap.exists || snap.data().guestUid !== uid) return null;
    return toBooking(snap);
  },

  async countAwaitingPayment(uid) {
    const agg = await db().collection(COLLECTION).where("guestUid", "==", uid).where("status", "==", "awaiting_payment").count().get();
    return agg.data().count;
  },
};