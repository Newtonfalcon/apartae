// src/services/availability.service.js
// Host calendar and availability checks, backed by properties/{id}/nights/{date}.
// Blocking and unblocking run in transactions that read every affected night first, so a held or booked night can
// never be overwritten, and a range that touches any active reservation is rejected as a whole.
import "server-only";
import { Timestamp } from "firebase-admin/firestore";
import { getDb } from "@/lib/server/db";
import { runBookingTx } from "@/lib/server/tx";
import { AuthError } from "@/lib/auth/errors";
import { todayInLagos } from "@/lib/bookings/format";
import { MAX_BLOCK_NIGHTS } from "@/lib/bookings/constants";
import { addDays, isIsoDate, nightsBetween } from "@/lib/bookings/dates";
import { CONFLICT_COPY, blockNights, firstConflict, nightsCol, nightState, readNights, reclaimedBookingIds, releaseBlocked } from "./inventory.service";
import { bookingEngine } from "./bookingEngine.service";

const err = (code, message, status = 409, details) => Object.assign(new AuthError(code, message, status), details ? { details } : {});

async function ownedProperty(tx, db, hostId, propertyId) {
  const snap = await tx.get(db.collection("properties").doc(propertyId));
  if (!snap.exists || snap.data().hostId !== hostId) throw err("not-found", "Property not found.", 404);
  if (["suspended", "archived"].includes(snap.data().status)) throw err("locked", "This listing is suspended or archived.", 403);
  return snap.data();
}

function rangeDates(from, to) {
  if (!isIsoDate(from) || !isIsoDate(to)) throw err("invalid-dates", "Choose valid dates.", 400);
  if (from < todayInLagos()) throw err("past-date", "You cannot change dates in the past.", 400);
  if (to < from) throw err("invalid-range", "The last date cannot be before the first.", 400);
  const dates = nightsBetween(from, addDays(to, 1)); // "to" is inclusive for blocking
  if (dates.length > MAX_BLOCK_NIGHTS) throw err("range-too-long", `You can change up to ${MAX_BLOCK_NIGHTS} nights at a time.`, 400);
  return dates;
}

export const availabilityService = {
  // Inventory for one property and month window, for the host calendar. Verifies ownership first.
  async getMonth(hostId, propertyId, { start, end }) {
    const db = getDb();
    const prop = await db.collection("properties").doc(propertyId).get();
    if (!prop.exists || prop.data().hostId !== hostId) throw err("not-found", "Property not found.", 404);
    const snap = await nightsCol(db, propertyId).where("date", ">=", start).where("date", "<", end).get();
    const now = Timestamp.now().toMillis();
    const nights = {};
    for (const d of snap.docs) {
      const state = nightState(d, now); // a lapsed hold is shown as available because it can be reclaimed
      if (state === "held" || state === "booked" || state === "blocked") nights[d.data().date] = { status: state, bookingId: d.data().bookingId ?? null };
    }
    return nights;
  },

  // Advisory availability for the public booking form. The booking transaction remains the final authority.
  async check(propertyId, checkIn, checkOut) {
    const db = getDb();
    const dates = nightsBetween(checkIn, checkOut);
    if (dates.length === 0) return { available: true };
    const snaps = await db.getAll(...dates.map((d) => nightsCol(db, propertyId).doc(d)));
    const rows = dates.map((date, i) => ({ date, snap: snaps[i] }));
    const conflict = firstConflict(rows, Timestamp.now().toMillis());
    return conflict ? { available: false, date: conflict.date, state: conflict.state, message: CONFLICT_COPY[conflict.state] ?? CONFLICT_COPY.blocked } : { available: true };
  },

  async block(host, propertyId, { from, to, reason = "" }) {
    const db = getDb();
    const dates = rangeDates(from, to);
    let reclaimed = [];
    await runBookingTx(db, async (tx) => {
      reclaimed = [];
      await ownedProperty(tx, db, host.uid, propertyId);
      const rows = await readNights(tx, db, propertyId, dates);
      const now = Timestamp.now().toMillis();
      const bad = rows.find((r) => ["held", "booked"].includes(nightState(r.snap, now)));
      if (bad) throw err("dates-unavailable", `${nightState(bad.snap, now) === "booked" ? "A reservation" : "A temporary hold"} already covers ${bad.date}. Nothing was blocked.`, 409, { date: bad.date });
      reclaimed = reclaimedBookingIds(rows, now, null);
      blockNights(tx, rows.filter((r) => nightState(r.snap, now) !== "blocked"), { propertyId, hostId: host.uid, reason: String(reason ?? "").trim().slice(0, 100) });
    });
    await Promise.allSettled(reclaimed.map((id) => bookingEngine.expireOne(id)));
    return { blocked: dates.length };
  },

  // Only releases blocked nights. Held and booked nights inside the range are left exactly as they are.
  async unblock(host, propertyId, { from, to }) {
    const db = getDb();
    const dates = rangeDates(from, to);
    let released = 0;
    await runBookingTx(db, async (tx) => {
      await ownedProperty(tx, db, host.uid, propertyId);
      const rows = await readNights(tx, db, propertyId, dates);
      released = releaseBlocked(tx, rows);
    });
    return { released };
  },
};