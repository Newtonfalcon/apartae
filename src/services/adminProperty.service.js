// src/services/adminProperty.service.js
// The ONLY path that publishes, rejects, suspends, restores or archives a listing. Hosts have no route to it.
// Each action validates, updates the listing, appends review history and writes an audit entry atomically.
import "server-only";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getDb, iso, requireAdminActor } from "@/lib/server/db";
import { auditEntry, auditRef, listAuditFor } from "@/lib/server/audit";
import { listDocs, usersByIds } from "@/lib/server/query";
import { AuthError } from "@/lib/auth/errors";
import { LIST_LIMIT, PROPERTY_ACTIONS } from "@/lib/admin/constants";
import { MIN_IMAGES, PROPERTY_STATUS_KEYS } from "@/lib/host/constants";
import { validateListing } from "@/lib/host/validation";
import { toProperty } from "./property.service";

const COL = "properties";
const hist = (h) => ({ action: h.action, from: h.from ?? null, to: h.to ?? null, by: h.by, byName: h.byName ?? "Admin", at: iso(h.at), reason: h.reason ?? null });

function toAdminProperty(snap) {
  const d = snap.data();
  return { ...toProperty(snap), reviewHistory: (d.reviewHistory ?? []).map(hist), approvedBy: d.approvedBy ?? null, approvedAt: iso(d.approvedAt), publishedAt: iso(d.publishedAt) };
}

export const adminPropertyService = {
  async list({ status } = {}) {
    const filters = PROPERTY_STATUS_KEYS.includes(status) ? [["status", status]] : [];
    const docs = await listDocs(COL, { filters, orderField: "updatedAt", limit: LIST_LIMIT });
    const properties = docs.map(toAdminProperty);
    const hosts = await usersByIds(properties.map((p) => p.hostId));
    return properties.map((p) => ({ ...p, host: hosts.get(p.hostId) ?? null }));
  },

  async get(id) {
    const snap = await getDb().collection(COL).doc(id).get();
    if (!snap.exists) return null;
    const property = toAdminProperty(snap);
    const [hosts, audit] = await Promise.all([usersByIds([property.hostId]), listAuditFor(id)]);
    return { property, host: hosts.get(property.hostId) ?? null, audit };
  },

  async act(actor, id, { action, reason = "" }) {
    requireAdminActor(actor);
    const rule = PROPERTY_ACTIONS[action];
    if (!rule) throw new AuthError("bad-action", "Unknown action.", 400);
    if (rule.reason && reason.trim().length < 5) throw new AuthError("reason-required", "A reason is required for this action.", 400);

    const db = getDb();
    const ref = db.collection(COL).doc(id);
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw new AuthError("not-found", "Property not found.", 404);
      const d = snap.data();
      if (!rule.from.includes(d.status)) throw new AuthError("bad-transition", `A ${d.status.replace("_", " ")} listing cannot be ${action.replace("_", " ")}d this way.`, 409);

      const to = action === "restore" ? (d.status === "archived" ? "draft" : "published") : rule.to;
      const update = {
        status: to,
        reviewedAt: FieldValue.serverTimestamp(),
        reviewedBy: actor.uid,
        updatedAt: FieldValue.serverTimestamp(),
        reviewHistory: [...(d.reviewHistory ?? []), { action, from: d.status, to, by: actor.uid, byName: actor.fullName ?? null, at: Timestamp.now(), reason: reason || null }],
      };

      if (to === "published") {
        // Publishing needs a complete listing, photographs, a price and a healthy host account.
        const host = await tx.get(db.collection("users").doc(d.hostId));
        if (!host.exists || host.data().role !== "host" || host.data().accountStatus !== "active") {
          throw new AuthError("host-inactive", "The host's account is not an active host account.", 409);
        }
        if (action === "approve") {
          const missing = Object.values(validateListing(d)).flat();
          if ((d.images ?? []).length < MIN_IMAGES) missing.push(`The listing needs at least ${MIN_IMAGES} photographs.`);
          if (!(Number(d.nightlyPrice) > 0)) missing.push("A nightly price is required.");
          if (missing.length) {
            const err = new AuthError("incomplete", "This listing is not complete enough to publish.", 422);
            err.details = missing;
            throw err;
          }
          Object.assign(update, { approvedBy: actor.uid, approvedAt: FieldValue.serverTimestamp(), rejectionReason: null });
          if (!d.publishedAt) update.publishedAt = FieldValue.serverTimestamp();
        } else {
          update.rejectionReason = null;
        }
      }
      if (to === "rejected") update.rejectionReason = reason;
      if (["suspended", "archived"].includes(to)) Object.assign(update, { featured: false, featuredOrder: null, featuredFrom: null, featuredTo: null }); // never stay featured while hidden

      tx.update(ref, update);
      tx.create(auditRef(db), auditEntry(actor, { action: `property.${action}`, collection: COL, targetId: id, previous: { status: d.status, featured: Boolean(d.featured) }, next: { status: to }, reason }));
    });
    const { property } = await this.get(id);
    return { property: { id: property.id, status: property.status } };
  },
};
