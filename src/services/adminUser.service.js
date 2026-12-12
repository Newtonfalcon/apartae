// src/services/adminUser.service.js
import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getDb, iso, requireAdminActor } from "@/lib/server/db";
import { getFirebaseAdmin } from "@/lib/firebase/admin";
import { auditEntry, auditRef, listAuditFor } from "@/lib/server/audit";
import { countOf, listDocs } from "@/lib/server/query";
import { AuthError } from "@/lib/auth/errors";
import { LIST_LIMIT } from "@/lib/admin/constants";

const ROLES = ["guest", "host", "admin"];
const STATUSES = ["active", "suspended"];

// Only non-sensitive profile fields. No tokens, providers or credentials are ever exposed.
const toUser = (snap) => {
  const d = snap.data();
  return { uid: snap.id, fullName: d.fullName, email: d.email, role: d.role, accountStatus: d.accountStatus, emailVerified: Boolean(d.emailVerified), createdAt: iso(d.createdAt), suspendedReason: d.suspendedReason ?? null };
};

export const adminUserService = {
  // `q` searches by email prefix (a single range query). Otherwise role/status equality filters apply.
  async list({ role, status, q } = {}) {
    const db = getDb();
    const term = typeof q === "string" ? q.trim().toLowerCase().slice(0, 80) : "";
    if (term) {
      const snap = await db.collection("users").where("email", ">=", term).where("email", "<=", `${term}\uf8ff`).limit(25).get();
      return snap.docs.map(toUser);
    }
    const filters = [];
    if (ROLES.includes(role)) filters.push(["role", role]);
    if (STATUSES.includes(status)) filters.push(["accountStatus", status]);
    return (await listDocs("users", { filters, orderField: "createdAt", limit: LIST_LIMIT })).map(toUser);
  },

  async get(uid) {
    const db = getDb();
    const snap = await db.collection("users").doc(uid).get();
    if (!snap.exists) return null;
    const user = toUser(snap);

    let lastSignIn = null;
    try {
      lastSignIn = (await getFirebaseAdmin().auth.getUser(uid)).metadata?.lastSignInTime ?? null; // activity only, nothing sensitive
    } catch {
      /* account may exist only in Firestore */
    }
    const propertyBrief = (d) => ({ id: d.id, title: d.data().title ?? "Untitled listing", status: d.data().status });
    const bookingBrief = (d) => ({ id: d.id, reference: d.data().reference ?? `APT-${d.id.slice(0, 6).toUpperCase()}`, title: d.data().propertyTitle, status: d.data().status });
    const [properties, asGuest, asHost, support, application, audit] = await Promise.all([
      db.collection("properties").where("hostId", "==", uid).limit(20).get(),
      db.collection("bookings").where("guestUid", "==", uid).limit(20).get(),
      db.collection("bookings").where("hostId", "==", uid).limit(20).get(),
      countOf(db.collection("supportRequests").where("uid", "==", uid)),
      db.collection("hostApplications").doc(uid).get(),
      listAuditFor(uid),
    ]);
    return {
      user,
      lastSignIn,
      properties: properties.docs.map(propertyBrief),
      guestBookings: asGuest.docs.map(bookingBrief),
      hostBookings: asHost.docs.map(bookingBrief),
      supportCount: support,
      applicationStatus: application.exists ? application.data().status : null,
      audit,
    };
  },

  // Suspension is enforced server-side everywhere: sessions are rejected for non-active accounts.
  async setStatus(actor, uid, { action, reason }) {
    requireAdminActor(actor);
    if (actor.uid === uid) throw new AuthError("forbidden", "You cannot change your own account status.", 403);
    const db = getDb();
    const ref = db.collection("users").doc(uid);
    const to = action === "suspend" ? "suspended" : "active";
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw new AuthError("not-found", "User not found.", 404);
      const d = snap.data();
      if (d.role === "admin") throw new AuthError("forbidden", "Administrator accounts are managed from the server, not from this page.", 403);
      if (d.accountStatus === to) throw new AuthError("no-change", `This account is already ${to}.`, 409);
      tx.update(ref, { accountStatus: to, updatedAt: FieldValue.serverTimestamp(), suspendedReason: to === "suspended" ? reason : null, statusChangedBy: actor.uid, statusChangedAt: FieldValue.serverTimestamp() });
      tx.create(auditRef(db), auditEntry(actor, { action: `user.${action}`, collection: "users", targetId: uid, previous: { accountStatus: d.accountStatus }, next: { accountStatus: to }, reason }));
    });
    // Defence in depth: also disable sign-in at Firebase Auth and end existing sessions.
    try {
      const { auth } = getFirebaseAdmin();
      await auth.updateUser(uid, { disabled: to === "suspended" });
      if (to === "suspended") await auth.revokeRefreshTokens(uid);
    } catch (err) {
      console.error("Auth disable sync failed:", err?.code ?? err?.message);
    }
    return { user: { uid, accountStatus: to } };
  },
};
