// src/services/bookingEngine.service.js
// The booking engine. EVERY booking write goes through here, on the server, inside Firestore transactions.
//
// Invariants:
//  1. A night (properties/{id}/nights/{date}) is claimed by at most one active reservation. Claims read every
//     required night inside a transaction and write only after all reads, so two overlapping accepts cannot both win.
//  2. Statuses only change along lib/bookings/status.js. Guests and hosts never send a status, price or owner.
//  3. Prices come from the property's current price and platform settings, are snapshotted on the booking, and are
//     never read from a request.
//  4. Nothing becomes "confirmed" without a verified, matching payment record (confirmWithVerifiedPayment).
//  5. Releasing a booking frees only the nights that booking still owns.
import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getDb } from "@/lib/server/db";
import { runBookingTx } from "@/lib/server/tx";
import { auditEntry, auditRef } from "@/lib/server/audit";
import { AuthError } from "@/lib/auth/errors";
import { todayInLagos } from "@/lib/bookings/format";
import { HOLD_MINUTES, MESSAGE_MAX, WARN_BEFORE_EXPIRY_MINUTES } from "@/lib/bookings/constants";
import { nightsBetween, validateStay } from "@/lib/bookings/dates";
import { computePricing } from "@/lib/bookings/pricing";
import { ACTIVE, canTransition, historyEntry, transitionError } from "@/lib/bookings/status";
import { adminSettingsService } from "./adminSettings.service";
import { CONFLICT_COPY, claimNights, firstConflict, readNights, reclaimedBookingIds, releaseOwned } from "./inventory.service";
import { notificationService } from "./notification.service";

const BOOKINGS = "bookings";
const SYSTEM = { uid: null, role: "system" };
const millis = (ts) => (ts?.toMillis ? ts.toMillis() : 0);
const err = (code, message, status = 409, details) => Object.assign(new AuthError(code, message, status), details ? { details } : {});

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
// Deterministic from the booking id, so a reference never needs a separate uniqueness lookup.
export function referenceFor(id) {
  const bytes = createHash("sha256").update(id).digest();
  return `APT-${Array.from({ length: 8 }, (_, i) => ALPHABET[bytes[i] % ALPHABET.length]).join("")}`;
}

// With an idempotency key the id is stable for the same guest and the same request, so a double submit
// resolves to one booking. Different dates or guests always produce a different id.
function newBookingId(uid, key, parts) {
  if (!key) return `bk${randomBytes(12).toString("hex")}`;
  return `bk${createHash("sha256").update([uid, key, ...parts].join("|")).digest("hex").slice(0, 24)}`;
}

const stayDates = (b) => nightsBetween(b.checkIn, b.checkOut);
// Bookings created before this engine may lack a history array; start one from what we know.
const hist = (b) => (Array.isArray(b.statusHistory) && b.statusHistory.length ? b.statusHistory : [{ status: b.status, at: b.createdAt ?? Timestamp.now() }]);
const LEGACY = "This booking was made before online booking existed and is handled by the Apartae team.";

function bookingSummary(id, d) {
  return { id, reference: d.reference, status: d.status, checkIn: d.checkIn, checkOut: d.checkOut, total: d.total };
}

export const bookingEngine = {
  // ---- Guest: create a request. Creates NO hold: pending requests may overlap; only an accept claims nights. ----
  async createRequest(user, { propertyId, checkIn, checkOut, guests, message = "", idempotencyKey = null }) {
    const db = getDb();
    const settings = await adminSettingsService.get();
    const today = todayInLagos();
    const id = newBookingId(user.uid, idempotencyKey, [propertyId, checkIn, checkOut, guests]);
    const bookingRef = db.collection(BOOKINGS).doc(id);
    const propertyRef = db.collection("properties").doc(propertyId);
    let created;

    await runBookingTx(db, async (tx) => {
      const [propertySnap, existing, myBookings] = await Promise.all([
        tx.get(propertyRef),
        tx.get(bookingRef),
        tx.get(db.collection(BOOKINGS).where("guestUid", "==", user.uid).where("propertyId", "==", propertyId).limit(50)),
      ]);

      if (existing.exists) { // the same request was already submitted: return it instead of creating a second one
        if (existing.data().guestUid !== user.uid) throw err("conflict", "Could not create this request.", 409);
        created = bookingSummary(id, existing.data());
        return;
      }

      const p = propertySnap.exists ? propertySnap.data() : null;
      if (!p || p.status !== "published" || !Number.isInteger(p.nightlyPrice) || p.nightlyPrice < 1) {
        throw err("property-unavailable", "This property is not available to book.", 404);
      }
      if (p.hostId === user.uid) throw err("own-property", "You cannot book your own property.", 403);

      const stay = validateStay({ checkIn, checkOut, today, minNights: p.minNights ?? 1, maxNights: settings.maxBookingNights });
      if (!stay.ok) throw err(stay.code, stay.message, 400);
      if (!Number.isInteger(guests) || guests < 1) throw err("invalid-guests", "Choose how many guests are staying.", 400);
      if (guests > p.maxGuests) throw err("capacity", `This property sleeps up to ${p.maxGuests} ${p.maxGuests === 1 ? "guest" : "guests"}.`, 400);

      const duplicate = myBookings.docs.some((d) => ACTIVE.includes(d.data().status) && checkIn < d.data().checkOut && d.data().checkIn < checkOut);
      if (duplicate) throw err("duplicate-request", "You already have a request for these dates at this property.", 409);

      const hostSnap = await tx.get(db.collection("users").doc(p.hostId));
      const rows = await readNights(tx, db, propertyId, nightsBetween(checkIn, checkOut));
      const conflict = firstConflict(rows, Timestamp.now().toMillis());
      if (conflict) throw err("dates-unavailable", CONFLICT_COPY[conflict.state] ?? CONFLICT_COPY.blocked, 409, { date: conflict.date });

      const pricing = computePricing({ nightlyPrice: p.nightlyPrice, nights: stay.nights, cleaningFee: p.cleaningFee ?? 0, serviceFeePercent: settings.serviceFeePercent });
      const now = Timestamp.now();
      const doc = {
        reference: referenceFor(id),
        propertyId, propertySlug: p.slug, propertyTitle: p.title, propertyArea: p.area, propertyCover: p.images?.[0]?.url ?? null,
        guestUid: user.uid, guestName: user.fullName,
        hostId: p.hostId, hostName: hostSnap.exists ? hostSnap.data().fullName ?? null : null, managedBy: "host",
        checkIn, checkOut, nights: stay.nights, guests,
        pricing, // immutable price snapshot: later changes to the property never alter this booking
        nightlyPrice: pricing.nightlyRate, cleaningFee: pricing.cleaningFee, serviceFee: pricing.serviceFee, total: pricing.total, // flat copies used by existing screens
        status: "pending", paymentStatus: "unpaid",
        guestMessage: String(message ?? "").trim().slice(0, MESSAGE_MAX),
        approvedAt: null, declinedAt: null, confirmedAt: null, cancelledAt: null,
        expiresAt: Timestamp.fromMillis(now.toMillis() + settings.bookingRequestExpiryHours * 3_600_000),
        createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(),
        statusHistory: [historyEntry({ from: null, to: "pending", actor: { uid: user.uid, role: "guest" }, at: now })],
      };
      tx.create(bookingRef, doc);
      created = { id, reference: doc.reference, status: "pending", checkIn, checkOut, total: pricing.total, hostId: p.hostId, isNew: true };
    });

    if (created.isNew) {
      await notificationService.emit("booking.requested", { bookingId: id, recipients: [{ uid: user.uid, role: "guest" }], data: { reference: created.reference } });
      await notificationService.emit("booking.new_request", { bookingId: id, recipients: [{ uid: created.hostId, role: "host" }], data: { reference: created.reference } });
    }
    return created;
  },

  // ---- Host: accept (atomically claims every night) or decline. ----
  async hostRespond(host, bookingId, { decision, reason = "" }) {
    const db = getDb();
    const bookingRef = db.collection(BOOKINGS).doc(bookingId);
    let outcome;
    let reclaimed = [];
    let guestUid;

    await runBookingTx(db, async (tx) => {
      outcome = null; reclaimed = [];
      const snap = await tx.get(bookingRef);
      // Same response for "missing" and "someone else's" so ids cannot be probed.
      if (!snap.exists || snap.data().hostId !== host.uid) throw err("not-found", "Booking not found.", 404);
      const b = snap.data();
      guestUid = b.guestUid;
      if (!b.propertyId) throw err("legacy-booking", LEGACY, 409);
      const propertyRef = db.collection("properties").doc(b.propertyId);
      const propertySnap = await tx.get(propertyRef);
      if (!propertySnap.exists || propertySnap.data().hostId !== host.uid) throw err("not-found", "Booking not found.", 404);

      if (b.status !== "pending") throw err("already-processed", "This request has already been handled.", 409);
      const now = Timestamp.now();
      const next = decision === "accept" ? "awaiting_payment" : "declined";
      if (!canTransition(b.status, next)) throw err("invalid-transition", transitionError(b.status, next), 409);

      // An unanswered request past its expiry is closed instead of accepted.
      if (b.expiresAt && millis(b.expiresAt) <= now.toMillis()) {
        tx.update(bookingRef, {
          status: "expired", updatedAt: FieldValue.serverTimestamp(),
          statusHistory: [...hist(b), historyEntry({ from: "pending", to: "expired", actor: SYSTEM, reason: "Request expired before it was answered.", at: now })],
        });
        outcome = "expired";
        return;
      }
      if (b.checkIn < todayInLagos()) throw err("dates-passed", "These dates have already started, so this request can no longer be answered.", 409);

      if (decision === "decline") {
        tx.update(bookingRef, {
          status: "declined", declinedAt: FieldValue.serverTimestamp(), declineReason: String(reason ?? "").trim().slice(0, 300) || null,
          respondedAt: FieldValue.serverTimestamp(), respondedBy: host.uid, updatedAt: FieldValue.serverTimestamp(),
          statusHistory: [...hist(b), historyEntry({ from: "pending", to: "declined", actor: { uid: host.uid, role: "host" }, reason, at: now })],
        });
        outcome = "declined";
        return;
      }

      // ACCEPT. All reads first, then every write.
      const rows = await readNights(tx, db, b.propertyId, stayDates(b));
      const conflict = firstConflict(rows, now.toMillis(), bookingId);
      if (conflict) throw err("dates-unavailable", CONFLICT_COPY[conflict.state] ?? CONFLICT_COPY.blocked, 409, { date: conflict.date });

      const holdExpiresAt = Timestamp.fromMillis(now.toMillis() + HOLD_MINUTES * 60_000);
      reclaimed = reclaimedBookingIds(rows, now.toMillis(), bookingId);
      claimNights(tx, rows, { propertyId: b.propertyId, bookingId, status: "held", holdExpiresAt });
      tx.update(bookingRef, {
        status: "awaiting_payment", approvedAt: FieldValue.serverTimestamp(), expiresAt: holdExpiresAt,
        respondedAt: FieldValue.serverTimestamp(), respondedBy: host.uid, updatedAt: FieldValue.serverTimestamp(),
        statusHistory: [...hist(b), historyEntry({ from: "pending", to: "awaiting_payment", actor: { uid: host.uid, role: "host" }, at: now })],
      });
      outcome = "accepted";
    });

    if (outcome === "expired") throw err("request-expired", "This request expired before it was answered, so it cannot be accepted.", 409);
    // Bookings whose lapsed holds we reclaimed are closed now. This only releases nights they still own.
    await Promise.allSettled(reclaimed.map((rid) => this.expireOne(rid)));
    await notificationService.emit(outcome === "accepted" ? "booking.accepted" : "booking.declined", { bookingId, recipients: [{ uid: guestUid, role: "guest" }] });
    return { outcome };
  },

  // ---- Guest: cancel their own pending request or unpaid hold. Confirmed bookings go through support. ----
  async guestCancel(user, bookingId, reason = "") {
    const db = getDb();
    const ref = db.collection(BOOKINGS).doc(bookingId);
    let hostId;
    await runBookingTx(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists || snap.data().guestUid !== user.uid) throw err("not-found", "Booking not found.", 404);
      const b = snap.data();
      hostId = b.hostId;
      if (!canTransition(b.status, "cancelled") || b.status === "confirmed") {
        throw err("not-cancellable", b.status === "confirmed" ? "A confirmed booking can only be cancelled through Apartae support." : `A ${b.status.replace("_", " ")} booking cannot be cancelled.`, 409);
      }
      const rows = b.status === "awaiting_payment" && b.propertyId ? await readNights(tx, db, b.propertyId, stayDates(b)) : [];
      const now = Timestamp.now();
      releaseOwned(tx, rows, ref.id);
      tx.update(ref, {
        status: "cancelled", cancelledAt: FieldValue.serverTimestamp(), cancelReason: String(reason ?? "").trim().slice(0, 300) || null, updatedAt: FieldValue.serverTimestamp(),
        statusHistory: [...hist(b), historyEntry({ from: b.status, to: "cancelled", actor: { uid: user.uid, role: "guest" }, reason, at: now })],
      });
    });
    await notificationService.emit("booking.cancelled", { bookingId, recipients: [{ uid: hostId, role: "host" }] });
    return { id: bookingId, status: "cancelled" };
  },

  // ---- Expiry. Safe to call any number of times and from several places at once. ----
  async expireOne(bookingId) {
    const db = getDb();
    const ref = db.collection(BOOKINGS).doc(bookingId);
    let expired = null;
    await runBookingTx(db, async (tx) => {
      expired = null;
      const snap = await tx.get(ref);
      if (!snap.exists) return;
      const b = snap.data();
      const now = Timestamp.now();
      if (!ACTIVE.includes(b.status) || !b.expiresAt || millis(b.expiresAt) > now.toMillis()) return; // not due (legacy bookings have no expiry)
      const rows = b.status === "awaiting_payment" && b.propertyId ? await readNights(tx, db, b.propertyId, stayDates(b)) : [];
      releaseOwned(tx, rows, bookingId); // frees only nights this booking still owns
      tx.update(ref, {
        status: "expired", updatedAt: FieldValue.serverTimestamp(),
        statusHistory: [...hist(b), historyEntry({ from: b.status, to: "expired", actor: SYSTEM, reason: b.status === "pending" ? "Request not answered in time." : "Payment not completed in time.", at: now })],
      });
      expired = { guestUid: b.guestUid, hostId: b.hostId };
    });
    if (expired) await notificationService.emit("booking.expired", { bookingId, recipients: [{ uid: expired.guestUid, role: "guest" }, { uid: expired.hostId, role: "host" }] });
    return Boolean(expired);
  },

  // Used by read paths: closes any listed booking that is past its expiry. Returns how many changed.
  async settleExpired(docs) {
    const now = Timestamp.now().toMillis();
    const due = docs.filter((d) => ACTIVE.includes(d.data().status) && d.data().expiresAt && millis(d.data().expiresAt) <= now);
    const results = await Promise.all(due.map((d) => this.expireOne(d.id)));
    return results.filter(Boolean).length;
  },

  // ---- Administrator: close a booking (decline, cancel, expire) with a reason, releasing its nights, and audit it. ----
  async adminClose(actor, bookingId, { status, reason }) {
    if (!actor || actor.role !== "admin" || actor.accountStatus !== "active") throw err("forbidden", "Only administrators can do this.", 403);
    if (!reason || String(reason).trim().length < 10) throw err("reason-required", "A reason of at least 10 characters is required.", 400);
    const db = getDb();
    const ref = db.collection(BOOKINGS).doc(bookingId);
    let parties;
    await runBookingTx(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw err("not-found", "Booking not found.", 404);
      const b = snap.data();
      if (!canTransition(b.status, status) || status === "confirmed" || status === "completed") throw err("bad-transition", transitionError(b.status, status), 409);
      if (b.status === "confirmed") {
        const paid = await tx.get(db.collection("payments").where("bookingId", "==", bookingId));
        if (paid.docs.some((p) => p.data().status === "succeeded")) throw err("payment-exists", "This booking has a verified payment. Cancel it through the payment system so the guest is refunded.", 409);
      }
      const rows = OWNING.includes(b.status) && b.propertyId ? await readNights(tx, db, b.propertyId, stayDates(b)) : [];
      const now = Timestamp.now();
      releaseOwned(tx, rows, bookingId);
      tx.update(ref, {
        status, updatedAt: FieldValue.serverTimestamp(),
        ...(status === "cancelled" ? { cancelledAt: FieldValue.serverTimestamp(), cancelReason: reason } : {}),
        statusOverride: { from: b.status, to: status, reason, by: actor.uid, at: now },
        statusHistory: [...hist(b), historyEntry({ from: b.status, to: status, actor: { uid: actor.uid, role: "admin" }, reason, at: now })],
      });
      tx.create(auditRef(db), auditEntry(actor, { action: "booking.override", collection: BOOKINGS, targetId: bookingId, previous: { status: b.status }, next: { status }, reason }));
      parties = [{ uid: b.guestUid, role: "guest" }, { uid: b.hostId, role: "host" }];
    });
    await notificationService.emit(status === "declined" ? "booking.declined" : status === "expired" ? "booking.expired" : "booking.cancelled", { bookingId, recipients: parties });
    return { id: bookingId, status };
  },

  // ---- Payment stage hook. NOT exposed through any route. Confirms only with verified payment evidence. ----
  // Evidence is a payments/{paymentId} record written by the payment provider webhook (never by a user, host or admin).
  async confirmWithVerifiedPayment({ bookingId, paymentId }) {
    const db = getDb();
    const ref = db.collection(BOOKINGS).doc(bookingId);
    let parties;
    await runBookingTx(db, async (tx) => {
      const [snap, paySnap] = await Promise.all([tx.get(ref), tx.get(db.collection("payments").doc(paymentId))]);
      if (!snap.exists) throw err("not-found", "Booking not found.", 404);
      const b = snap.data();
      if (!b.propertyId) throw err("legacy-booking", LEGACY, 409);
      if (!canTransition(b.status, "confirmed")) throw err("bad-transition", transitionError(b.status, "confirmed"), 409);
      const pay = paySnap.exists ? paySnap.data() : null;
      if (!pay || pay.bookingId !== bookingId || pay.status !== "succeeded" || pay.verified !== true || pay.amount !== b.total || (pay.currency ?? "NGN") !== (b.pricing?.currency ?? "NGN")) {
        throw err("payment-not-verified", "There is no verified payment that matches this booking.", 402);
      }
      const now = Timestamp.now();
      if (millis(b.expiresAt) <= now.toMillis()) throw err("hold-expired", "The reservation hold expired before payment was verified. The payment must be refunded.", 409);
      const rows = await readNights(tx, db, b.propertyId, stayDates(b));
      // Every night must still be held by THIS booking and unexpired. Anything else means the hold was lost.
      const lost = rows.find((r) => { const d = r.snap.exists ? r.snap.data() : null; return !d || d.status !== "held" || d.bookingId !== bookingId || millis(d.holdExpiresAt) <= now.toMillis(); });
      if (lost) throw err("hold-lost", "The reserved nights are no longer held for this booking. The payment must be refunded.", 409, { date: lost.date });
      claimNights(tx, rows, { propertyId: b.propertyId, bookingId, status: "booked", holdExpiresAt: null });
      tx.update(ref, {
        status: "confirmed", paymentStatus: "paid", confirmedAt: FieldValue.serverTimestamp(), expiresAt: null, updatedAt: FieldValue.serverTimestamp(),
        statusHistory: [...hist(b), historyEntry({ from: b.status, to: "confirmed", actor: SYSTEM, reason: `Verified payment ${paymentId}`, at: now })],
      });
      parties = [{ uid: b.guestUid, role: "guest" }, { uid: b.hostId, role: "host" }];
    });
    await notificationService.emit("booking.payment_verified", { bookingId, recipients: parties });
    return { id: bookingId, status: "confirmed" };
  },

  // ---- Scheduled maintenance (see /api/cron/bookings). Everything is idempotent. ----
  async sweep({ limit = 200 } = {}) {
    const db = getDb();
    const now = Timestamp.now();
    const out = { expired: 0, completed: 0, warned: 0 };

    for (const status of ACTIVE) {
      const snap = await db.collection(BOOKINGS).where("status", "==", status).limit(limit).get();
      out.expired += await this.settleExpired(snap.docs);
      if (status === "awaiting_payment") { // warn holds that are close to lapsing, once each
        const soon = now.toMillis() + WARN_BEFORE_EXPIRY_MINUTES * 60_000;
        for (const d of snap.docs) {
          const b = d.data();
          if (b.status !== "awaiting_payment" || !b.expiresAt || b.expiryWarnedAt || millis(b.expiresAt) > soon || millis(b.expiresAt) <= now.toMillis()) continue;
          await d.ref.update({ expiryWarnedAt: FieldValue.serverTimestamp() });
          await notificationService.emit("booking.hold_expiring", { bookingId: d.id, recipients: [{ uid: b.guestUid, role: "guest" }] });
          out.warned += 1;
        }
      }
    }

    const today = todayInLagos();
    const confirmed = await db.collection(BOOKINGS).where("status", "==", "confirmed").limit(limit).get();
    for (const d of confirmed.docs) {
      if (d.data().checkOut > today) continue; // the stay is not over yet (check-out day itself still counts as in progress)
      const done = await runBookingTx(db, async (tx) => {
        const s = await tx.get(d.ref);
        const b = s.data();
        if (!s.exists || b.status !== "confirmed" || b.checkOut > todayInLagos()) return false;
        tx.update(d.ref, { status: "completed", updatedAt: FieldValue.serverTimestamp(), statusHistory: [...hist(b), historyEntry({ from: "confirmed", to: "completed", actor: SYSTEM, at: Timestamp.now() })] });
        return true;
      });
      if (done) out.completed += 1;
    }
    return out;
  },
};

const OWNING = ["awaiting_payment", "confirmed"];