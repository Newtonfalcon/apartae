// src/services/adminBooking.service.js
// Admin inspection of bookings plus a tightly limited, audited status override.
// Overrides can only close a booking (decline, cancel, expire). They can never confirm one, mark it paid
// or completed, or touch prices, so availability and payment integrity cannot be bypassed.
import "server-only";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getDb, iso, requireAdminActor } from "@/lib/server/db";
import { auditEntry, auditRef, listAuditFor } from "@/lib/server/audit";
import { listDocs, usersByIds } from "@/lib/server/query";
import { AuthError } from "@/lib/auth/errors";
import { BOOKING_OVERRIDES, LIST_LIMIT } from "@/lib/admin/constants";
import { STATUS_KEYS } from "@/lib/bookings/format";

const COL = "bookings";

function toAdminBooking(snap) {
  const d = snap.data();
  const createdAt = iso(d.createdAt);
  return {
    id: snap.id,
    reference: d.reference ?? `APT-${snap.id.slice(0, 6).toUpperCase()}`,
    propertyId: d.propertyId ?? null,
    propertySlug: d.propertySlug ?? null,
    propertyTitle: d.propertyTitle,
    propertyArea: d.propertyArea,
    guestUid: d.guestUid ?? null,
    guestName: d.guestName ?? "Guest",
    hostId: d.hostId ?? null,
    checkIn: d.checkIn,
    checkOut: d.checkOut,
    guests: d.guests,
    nights: d.nights,
    nightlyPrice: d.nightlyPrice,
    serviceFee: d.serviceFee ?? 0,
    total: d.total,
    status: d.status,
    statusOverride: d.statusOverride ? { from: d.statusOverride.from, to: d.statusOverride.to, reason: d.statusOverride.reason, by: d.statusOverride.by, at: iso(d.statusOverride.at) } : null,
    statusHistory: Array.isArray(d.statusHistory) ? d.statusHistory.map((e) => ({ status: e.status, at: iso(e.at) })) : null,
    createdAt,
    updatedAt: iso(d.updatedAt) ?? createdAt,
  };
}

const toPayment = (s) => ({ id: s.id, status: s.data().status, verified: s.data().verified === true, amount: Number(s.data().amount) || 0, provider: s.data().provider ?? null, reference: s.data().reference ?? s.id });

// Payment records for a set of bookings, in queries of at most 30 ids (Firestore "in" limit).
async function paymentsFor(ids) {
  const out = new Map();
  for (let i = 0; i < ids.length; i += 30) {
    const snap = await getDb().collection("payments").where("bookingId", "in", ids.slice(i, i + 30)).get();
    for (const s of snap.docs) out.set(s.data().bookingId, [...(out.get(s.data().bookingId) ?? []), toPayment(s)]);
  }
  return out;
}

export const adminBookingService = {
  async list({ status } = {}) {
    const filters = STATUS_KEYS.includes(status) ? [["status", status]] : [];
    const bookings = (await listDocs(COL, { filters, orderField: "createdAt", limit: LIST_LIMIT })).map(toAdminBooking);
    const [hosts, payments] = await Promise.all([usersByIds(bookings.map((b) => b.hostId)), paymentsFor(bookings.map((b) => b.id))]);
    return bookings.map((b) => ({ ...b, host: hosts.get(b.hostId) ?? null, payments: payments.get(b.id) ?? [] }));
  },

  async get(id) {
    const snap = await getDb().collection(COL).doc(id).get();
    if (!snap.exists) return null;
    const booking = toAdminBooking(snap);
    const [people, payments, audit] = await Promise.all([usersByIds([booking.guestUid, booking.hostId]), paymentsFor([id]), listAuditFor(id)]);
    return { booking, guest: people.get(booking.guestUid) ?? null, host: people.get(booking.hostId) ?? null, payments: payments.get(id) ?? [], audit, overrides: BOOKING_OVERRIDES[booking.status] ?? [] };
  },

  async override(actor, id, { status, reason }) {
    requireAdminActor(actor);
    const db = getDb();
    const ref = db.collection(COL).doc(id);
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw new AuthError("not-found", "Booking not found.", 404);
      const d = snap.data();
      if (!(BOOKING_OVERRIDES[d.status] ?? []).includes(status)) {
        throw new AuthError("bad-transition", `A ${d.status.replace("_", " ")} booking cannot be moved to ${status}.`, 409);
      }
      if (d.status === "confirmed") {
        // A verified payment exists for confirmed bookings, so cancelling needs a refund the payment system must perform.
        const paid = await tx.get(db.collection("payments").where("bookingId", "==", id));
        if (paid.docs.some((p) => p.data().status === "succeeded")) {
          throw new AuthError("payment-exists", "This booking has a verified payment. Cancel it through the payment system so the guest is refunded.", 409);
        }
      }
      tx.update(ref, {
        status,
        updatedAt: FieldValue.serverTimestamp(),
        statusOverride: { from: d.status, to: status, reason, by: actor.uid, at: Timestamp.now() }, // preserves the original status
        statusHistory: [...(d.statusHistory ?? [{ status: d.status, at: d.createdAt }]), { status, at: Timestamp.now(), override: true, by: actor.uid, reason }],
      });
      tx.create(auditRef(db), auditEntry(actor, { action: "booking.override", collection: COL, targetId: id, previous: { status: d.status }, next: { status }, reason }));
    });
    return { booking: { id, status } };
  },
};
