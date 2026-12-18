// src/services/inventory.service.js
// Per-property, per-night inventory: properties/{propertyId}/nights/{YYYY-MM-DD}.
//   { propertyId, date, status: "available" | "held" | "booked" | "blocked", bookingId, holdExpiresAt, updatedAt }
// A missing night document means "available". These helpers are used INSIDE Firestore transactions only:
// read every night first (readNights), decide, then write (claimNights / releaseOwned / blockNights).
// They never run outside a transaction, so the "one night, one active reservation" rule cannot be raced.
import "server-only";
import { FieldValue } from "firebase-admin/firestore";

export const nightsCol = (db, propertyId) => db.collection("properties").doc(propertyId).collection("nights");

const millis = (ts) => (ts?.toMillis ? ts.toMillis() : 0);

// Reads all nights in one batched call. Must be called before ANY write in the transaction.
export async function readNights(tx, db, propertyId, dates) {
  if (dates.length === 0) return [];
  const refs = dates.map((d) => nightsCol(db, propertyId).doc(d));
  const snaps = await tx.getAll(...refs);
  return dates.map((date, i) => ({ date, ref: refs[i], snap: snaps[i] }));
}

// available | held | booked | blocked | expired (a lapsed hold that can be reclaimed) | own (held by this booking)
export function nightState(snap, nowMs, bookingId = null) {
  if (!snap.exists) return "available";
  const d = snap.data();
  switch (d.status) {
    case "available": return "available";
    case "blocked": return "blocked";
    case "booked": return d.bookingId && d.bookingId === bookingId ? "own" : "booked";
    case "held":
      if (bookingId && d.bookingId === bookingId) return "own";
      return millis(d.holdExpiresAt) <= nowMs ? "expired" : "held";
    default: return "blocked"; // an unknown state is treated as unavailable (fail safe)
  }
}

export const CLAIMABLE = ["available", "expired", "own"];

// First night that cannot be claimed, or null.
export function firstConflict(rows, nowMs, bookingId = null) {
  for (const r of rows) {
    const state = nightState(r.snap, nowMs, bookingId);
    if (!CLAIMABLE.includes(state)) return { date: r.date, state };
  }
  return null;
}

// Other bookings whose lapsed holds are being reclaimed (so they can be marked expired afterwards).
export function reclaimedBookingIds(rows, nowMs, bookingId) {
  const ids = new Set();
  for (const r of rows) {
    if (nightState(r.snap, nowMs, bookingId) === "expired" && r.snap.data().bookingId) ids.add(r.snap.data().bookingId);
  }
  return [...ids];
}

// Writes. `create` for a night that does not exist yet means a concurrent creator makes the commit fail
// and retry; `set` on an existing night is protected by the transaction's read of that same document.
function put(tx, row, data) {
  const doc = { propertyId: data.propertyId, date: row.date, status: data.status, bookingId: data.bookingId ?? null, holdExpiresAt: data.holdExpiresAt ?? null, updatedAt: FieldValue.serverTimestamp(), ...(data.extra ?? {}) };
  if (row.snap.exists) tx.set(row.ref, doc);
  else tx.create(row.ref, doc);
}

export function claimNights(tx, rows, { propertyId, bookingId, status, holdExpiresAt = null }) {
  for (const r of rows) put(tx, r, { propertyId, status, bookingId, holdExpiresAt });
}

export function blockNights(tx, rows, { propertyId, hostId, reason }) {
  for (const r of rows) put(tx, r, { propertyId, status: "blocked", bookingId: null, extra: { blockedBy: hostId, reason: reason || null } });
}

// Releases ONLY nights this booking still owns, so another booking's nights are never freed by mistake.
export function releaseOwned(tx, rows, bookingId) {
  for (const r of rows) {
    if (!r.snap.exists) continue;
    const d = r.snap.data();
    if (d.bookingId === bookingId && (d.status === "held" || d.status === "booked")) {
      tx.set(r.ref, { propertyId: d.propertyId, date: r.date, status: "available", bookingId: null, holdExpiresAt: null, updatedAt: FieldValue.serverTimestamp() });
    }
  }
}

// Releases blocked nights only (host unblocking). Held and booked nights are never touched.
export function releaseBlocked(tx, rows) {
  let released = 0;
  for (const r of rows) {
    if (r.snap.exists && r.snap.data().status === "blocked") {
      tx.set(r.ref, { propertyId: r.snap.data().propertyId, date: r.date, status: "available", bookingId: null, holdExpiresAt: null, updatedAt: FieldValue.serverTimestamp() });
      released += 1;
    }
  }
  return released;
}

export const CONFLICT_COPY = {
  booked: "These dates are already reserved.",
  held: "These dates are temporarily held for another booking. Try again shortly or choose different dates.",
  blocked: "These dates are not available.",
};