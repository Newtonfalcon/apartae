// src/services/adminSupport.service.js
// Management of supportRequests/{id}, which guests and hosts create from their dashboards.
import "server-only";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getDb, iso, requireAdminActor } from "@/lib/server/db";
import { auditEntry, auditRef } from "@/lib/server/audit";
import { listDocs } from "@/lib/server/query";
import { AuthError } from "@/lib/auth/errors";
import { LIST_LIMIT, SUPPORT_STATUS_KEYS } from "@/lib/admin/constants";

const toRequest = (s) => {
  const d = s.data();
  return {
    id: s.id,
    reference: `SUP-${s.id.slice(0, 6).toUpperCase()}`,
    fullName: d.fullName ?? "User",
    email: d.email,
    uid: d.uid,
    subject: d.subject,
    message: d.message,
    bookingReference: d.bookingReference ?? null,
    status: d.status ?? "open",
    assignedTo: d.assignedTo ?? null,
    assignedToName: d.assignedToName ?? null,
    internalNotes: (d.internalNotes ?? []).map((n) => ({ byName: n.byName ?? "Admin", text: n.text, at: iso(n.at) })),
    createdAt: iso(d.createdAt),
  };
};

export const adminSupportService = {
  async list({ status } = {}) {
    const filters = SUPPORT_STATUS_KEYS.includes(status) ? [["status", status]] : [];
    return (await listDocs("supportRequests", { filters, orderField: "createdAt", limit: LIST_LIMIT })).map(toRequest);
  },

  async admins() {
    const snap = await getDb().collection("users").where("role", "==", "admin").limit(50).get();
    return snap.docs.filter((s) => s.data().accountStatus === "active").map((s) => ({ uid: s.id, fullName: s.data().fullName }));
  },

  async update(actor, id, { status, assignedTo, note }) {
    requireAdminActor(actor);
    const db = getDb();
    const ref = db.collection("supportRequests").doc(id);
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw new AuthError("not-found", "Support request not found.", 404);
      const d = snap.data();
      const update = { updatedAt: FieldValue.serverTimestamp() };
      const next = {};
      if (status !== undefined) { update.status = status; next.status = status; }
      if (assignedTo !== undefined) {
        if (assignedTo === null) Object.assign(update, { assignedTo: null, assignedToName: null });
        else {
          const admin = await tx.get(db.collection("users").doc(assignedTo));
          if (!admin.exists || admin.data().role !== "admin" || admin.data().accountStatus !== "active") throw new AuthError("bad-assignee", "Requests can only be assigned to active administrators.", 400);
          Object.assign(update, { assignedTo, assignedToName: admin.data().fullName });
        }
        next.assignedTo = assignedTo;
      }
      if (note && note.length >= 2) {
        update.internalNotes = [...(d.internalNotes ?? []), { by: actor.uid, byName: actor.fullName ?? null, text: note, at: Timestamp.now() }];
        next.note = true;
      }
      tx.update(ref, update);
      tx.create(auditRef(db), auditEntry(actor, { action: "support.update", collection: "supportRequests", targetId: id, previous: { status: d.status ?? "open", assignedTo: d.assignedTo ?? null }, next }));
    });
    return { request: { id } };
  },
};
