// src/services/notification.service.js
// Booking notification interface. NO email, SMS or push provider is configured in Apartae yet, so nothing is
// sent. Each event is written to the durable `notificationOutbox` collection with deliveryStatus
// "not_configured". When a provider is added, a worker (or Cloud Function) reads pending outbox records,
// sends them and updates deliveryStatus. Writing here is best effort and can never fail a booking action.
import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdmin } from "@/lib/firebase/admin";
import { NOTIFICATION_EVENTS } from "@/lib/bookings/constants";

export const notificationService = {
  // recipients: [{ uid, role }]. data: small, non-sensitive context (no card or payment details).
  async emit(event, { bookingId, recipients, data = {} }) {
    if (!NOTIFICATION_EVENTS.includes(event)) return 0;
    const admin = getFirebaseAdmin();
    if (!admin) return 0;
    try {
      const batch = admin.db.batch();
      for (const r of recipients.filter((x) => x?.uid)) {
        batch.set(admin.db.collection("notificationOutbox").doc(), {
          event, bookingId, recipientUid: r.uid, recipientRole: r.role,
          data, deliveryStatus: "not_configured", createdAt: FieldValue.serverTimestamp(),
        });
      }
      await batch.commit();
      return recipients.length;
    } catch (err) {
      console.error("Notification outbox write failed:", err?.code ?? err?.message);
      return 0;
    }
  },
};