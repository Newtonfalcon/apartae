// src/services/guest.service.js
// Server-only guest dashboard operations: overview, profile extras, support and deletion requests.
import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdmin } from "@/lib/firebase/admin";
import { AuthError } from "@/lib/auth/errors";
import { bookingService } from "./booking.service";
import { wishlistService } from "./wishlist.service";
import { userService } from "./user.service";

function db() {
  const admin = getFirebaseAdmin();
  if (!admin) throw new AuthError("not-configured", "The service is not configured on the server.", 503);
  return admin.db;
}

const iso = (ts) => (ts?.toDate ? ts.toDate().toISOString() : null);
const MAX_SUPPORT_PER_DAY = 5;
const SUPPORT_COOLDOWN_MS = 60_000;

export const guestService = {
  async getOverview(uid) {
    const [bookings, savedCount] = await Promise.all([bookingService.listForGuest(uid), wishlistService.count(uid)]);
    return { bookings, savedCount };
  },

  async getProfile(uid) {
    const profile = await userService.getProfile(uid);
    return profile ? { createdAt: iso(profile.createdAt) } : { createdAt: null };
  },

  // Name only. Role, email, status and verification can never be changed through this path.
  updateName: (uid, fullName) => userService.updateFullName(uid, fullName),

  async getDeletionRequest(uid) {
    const snap = await db().collection("deletionRequests").doc(uid).get();
    return snap.exists ? { requestedAt: iso(snap.data().requestedAt) } : null;
  },

  // Records a request for staff to process. Nothing is deleted here.
  async requestDeletion(user) {
    const ref = db().collection("deletionRequests").doc(user.uid);
    try {
      await ref.create({ uid: user.uid, email: user.email, status: "pending", requestedAt: FieldValue.serverTimestamp() });
    } catch (err) {
      if (!(err?.code === 6 || err?.code === "already-exists")) throw err;
    }
    return { requestedAt: iso((await ref.get()).data().requestedAt) };
  },

  async createSupportRequest(user, { subject, message, bookingId }) {
    const col = db().collection("supportRequests");

    // Simple abuse limits from this user's recent requests.
    const recent = (await col.where("uid", "==", user.uid).limit(25).get()).docs
      .map((d) => d.data().createdAt?.toMillis?.() ?? 0)
      .sort((a, b) => b - a);
    const now = Date.now();
    if (recent[0] && now - recent[0] < SUPPORT_COOLDOWN_MS) {
      throw new AuthError("rate-limited", "Please wait a minute before sending another request.", 429);
    }
    if (recent.filter((t) => now - t < 86_400_000).length >= MAX_SUPPORT_PER_DAY) {
      throw new AuthError("rate-limited", "You have reached today's limit. Please email us directly.", 429);
    }

    let booking = null;
    if (bookingId) {
      booking = await bookingService.getForGuest(user.uid, bookingId); // must belong to this guest
      if (!booking) throw new AuthError("not-found", "That booking was not found.", 404);
    }

    const ref = await col.add({
      uid: user.uid,
      email: user.email,
      fullName: user.fullName,
      subject,
      message,
      bookingId: booking?.id ?? null,
      bookingReference: booking?.reference ?? null,
      status: "open",
      createdAt: FieldValue.serverTimestamp(),
    });
    return { reference: `SUP-${ref.id.slice(0, 6).toUpperCase()}` };
  },
};
