// src/lib/server/audit.js
// adminAuditLogs/{id}: append-only record of admin actions. Written by the server inside the same
// transaction as the action it describes, and never writable or readable by ordinary clients.
import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getDb, iso } from "./db";

export const auditRef = (db) => db.collection("adminAuditLogs").doc();

export function auditEntry(actor, { action, collection, targetId, previous = null, next = null, reason = null }) {
  return {
    adminUid: actor.uid,
    adminName: actor.fullName ?? null,
    action,
    targetCollection: collection,
    targetId,
    previous,
    next,
    reason: reason || null,
    createdAt: FieldValue.serverTimestamp(),
  };
}

function toEntry(snap) {
  const d = snap.data();
  return { id: snap.id, adminUid: d.adminUid, adminName: d.adminName ?? "Admin", action: d.action, targetCollection: d.targetCollection, targetId: d.targetId, previous: d.previous ?? null, next: d.next ?? null, reason: d.reason ?? null, createdAt: iso(d.createdAt) };
}

export async function listAuditFor(targetId, limit = 20) {
  const snap = await getDb().collection("adminAuditLogs").where("targetId", "==", targetId).limit(100).get();
  return snap.docs.map(toEntry).sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "")).slice(0, limit);
}

export async function listRecentAudit(limit = 8) {
  const snap = await getDb().collection("adminAuditLogs").orderBy("createdAt", "desc").limit(limit).get();
  return snap.docs.map(toEntry);
}