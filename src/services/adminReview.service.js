// src/services/adminReview.service.js
// Moderation of reviews/{id}. The guest's text and rating are never edited: moderation only toggles
// visibility and records who did it and why. Expected record: { propertyId, propertyTitle, guestUid,
// guestName, rating, comment, status: "visible" | "hidden", createdAt }.
import "server-only";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getDb, iso, requireAdminActor } from "@/lib/server/db";
import { auditEntry, auditRef } from "@/lib/server/audit";
import { listDocs } from "@/lib/server/query";
import { AuthError } from "@/lib/auth/errors";
import { LIST_LIMIT, REVIEW_STATUS } from "@/lib/admin/constants";

const toReview = (s) => {
  const d = s.data();
  return {
    id: s.id,
    propertyId: d.propertyId ?? null,
    propertyTitle: d.propertyTitle ?? "Property",
    guestUid: d.guestUid ?? null,
    guestName: d.guestName ?? "Guest",
    rating: Number(d.rating) || 0,
    comment: d.comment ?? "",
    status: d.status === "hidden" ? "hidden" : "visible",
    moderation: d.moderation ? { reason: d.moderation.reason, by: d.moderation.byName ?? "Admin", at: iso(d.moderation.at) } : null,
    createdAt: iso(d.createdAt),
  };
};

export const adminReviewService = {
  async list({ status } = {}) {
    const filters = Object.keys(REVIEW_STATUS).includes(status) ? [["status", status]] : [];
    return (await listDocs("reviews", { filters, orderField: "createdAt", limit: LIST_LIMIT })).map(toReview);
  },

  async moderate(actor, id, { action, reason }) {
    requireAdminActor(actor);
    const db = getDb();
    const ref = db.collection("reviews").doc(id);
    const to = action === "hide" ? "hidden" : "visible";
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw new AuthError("not-found", "Review not found.", 404);
      const from = snap.data().status === "hidden" ? "hidden" : "visible";
      if (from === to) throw new AuthError("no-change", `This review is already ${to}.`, 409);
      // Only visibility and the moderation record change. comment and rating are never touched.
      tx.update(ref, { status: to, moderation: { reason, by: actor.uid, byName: actor.fullName ?? null, at: Timestamp.now(), action }, updatedAt: FieldValue.serverTimestamp() });
      tx.create(auditRef(db), auditEntry(actor, { action: `review.${action}`, collection: "reviews", targetId: id, previous: { status: from }, next: { status: to }, reason }));
    });
    return { review: { id, status: to } };
  },
};
