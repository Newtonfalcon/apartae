// src/services/hostBooking.service.js
// Server-only host view of bookings. Hosts see guest NAME only (no email, phone or uid) and can only
// accept or decline pending requests. Prices, payments, ownership and payment-driven statuses are untouchable.
import "server-only";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getDb, iso } from "@/lib/server/db";
import { AuthError } from "@/lib/auth/errors";
import { todayInLagos } from "@/lib/bookings/format";

const COL = "bookings";

function toHostBooking(snap) {
  const d = snap.data();
  const createdAt = iso(d.createdAt);
  return {
    id: snap.id,
    reference: d.reference ?? `APT-${snap.id.slice(0, 6).toUpperCase()}`,
    propertyId: d.propertyId ?? null,
    propertySlug: d.propertySlug,
    propertyTitle: d.propertyTitle,
    propertyArea: d.propertyArea,
    guestName: d.guestName ?? "Guest",
    checkIn: d.checkIn,
    checkOut: d.checkOut,
    guests: d.guests,
    nights: d.nights,
    nightlyPrice: d.nightlyPrice,
    serviceFee: d.serviceFee ?? 0,
    total: d.total,
    status: d.status,
    statusHistory: Array.isArray(d.statusHistory) ? d.statusHistory.map((e) => ({ status: e.status, at: iso(e.at) })) : null,
    createdAt,
    updatedAt: iso(d.updatedAt) ?? createdAt,
  };
}

const activity = (b) => b.updatedAt ?? b.createdAt ?? "";
const keyOf = (b) => b.propertyId ?? b.propertySlug;

export const hostBookingService = {
  // Only this host's records are queried.
  async listForHost(hostId) {
    const snap = await getDb().collection(COL).where("hostId", "==", hostId).limit(200).get();
    return snap.docs.map(toHostBooking).sort((a, b) => activity(b).localeCompare(activity(a)));
  },

  async getForHost(hostId, id) {
    const snap = await getDb().collection(COL).doc(id).get();
    if (!snap.exists || snap.data().hostId !== hostId) return null;
    return toHostBooking(snap);
  },

  async countPending(hostId) {
    const agg = await getDb().collection(COL).where("hostId", "==", hostId).where("status", "==", "pending").count().get();
    return agg.data().count;
  },

  // Accept moves a pending request to awaiting_payment. Decline closes it. Nothing else is writable.
  async respond(hostId, id, decision) {
    const db = getDb();
    const ref = db.collection(COL).doc(id);
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists || snap.data().hostId !== hostId) throw new AuthError("not-found", "Booking not found.", 404);
      const b = snap.data();
      if (b.status !== "pending") throw new AuthError("not-eligible", "Only pending requests can be answered.", 409);
      if (b.checkIn < todayInLagos()) throw new AuthError("past", "These dates have already started, so this request can no longer be answered.", 409);

      let next = "declined";
      if (decision === "accept") {
        // Never double-book: refuse if the dates overlap anything already accepted or confirmed.
        const others = await tx.get(db.collection(COL).where("hostId", "==", hostId).limit(300));
        const clash = others.docs.some((o) => {
          if (o.id === id) return false;
          const x = o.data();
          return ["awaiting_payment", "confirmed"].includes(x.status) && keyOf(x) === keyOf(b) && b.checkIn < x.checkOut && x.checkIn < b.checkOut;
        });
        if (clash) throw new AuthError("conflict", "These dates overlap another accepted booking for this property.", 409);
        next = "awaiting_payment";
      }
      tx.update(ref, {
        status: next,
        respondedAt: FieldValue.serverTimestamp(),
        respondedBy: hostId,
        updatedAt: FieldValue.serverTimestamp(),
        statusHistory: [...(b.statusHistory ?? [{ status: "pending", at: b.createdAt }]), { status: next, at: Timestamp.now() }],
      });
    });
    return this.getForHost(hostId, id);
  },
};
