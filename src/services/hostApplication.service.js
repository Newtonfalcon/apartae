// src/services/hostApplication.service.js
// Server-only host applications: hostApplications/{uid}. The document id IS the applicant's uid,
// so one person can only ever have one application document.
import "server-only";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getDb, iso, requireAdminActor } from "@/lib/server/db";
import { auditEntry, auditRef } from "@/lib/server/audit";
import { getFirebaseAdmin } from "@/lib/firebase/admin";
import { AuthError } from "@/lib/auth/errors";
import { APPLICATION_REVIEW_TRANSITIONS } from "@/lib/host/constants";

const COL = "hostApplications";

function toApplication(snap) {
  const d = snap.data();
  return {
    id: snap.id,
    fullName: d.fullName,
    email: d.email,
    phoneNumber: d.phoneNumber,
    residentialAddress: d.residentialAddress,
    applicantType: d.applicantType,
    hostingExperience: d.hostingExperience,
    propertyCount: d.propertyCount,
    preferredContactMethod: d.preferredContactMethod,
    propertyLocation: d.propertyLocation,
    propertyType: d.propertyType,
    bedrooms: d.bedrooms,
    propertyDescription: d.propertyDescription,
    status: d.status,
    reviewNote: d.status === "rejected" ? d.reviewNote ?? null : null,
    submittedAt: iso(d.submittedAt),
    reviewedAt: iso(d.reviewedAt),
  };
}

export const hostApplicationService = {
  async getForUser(uid) {
    const snap = await getDb().collection(COL).doc(uid).get();
    return snap.exists ? toApplication(snap) : null;
  },

  // `values` is already validated by applicationSchema. userId and email come from the session.
  // One active application per user: only a rejected application can be replaced.
  async submit(user, values) {
    const db = getDb();
    const ref = db.collection(COL).doc(user.uid);
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (snap.exists && snap.data().status !== "rejected") {
        throw new AuthError("application-exists", "You already have an application in progress.", 409);
      }
      tx.set(ref, {
        userId: user.uid,
        ...values,
        email: user.email,
        status: "pending",
        submittedAt: FieldValue.serverTimestamp(),
        reviewedAt: null,
        reviewedBy: null,
        reviewNote: null,
        attempts: (snap.exists ? snap.data().attempts ?? 1 : 0) + 1,
      });
    });
    return toApplication(await ref.get());
  },

  // Admin-only. Approval updates the application AND grants the host role in one transaction, together with
  // the review-history entry and the audit-log entry. Rejection requires a reason.
  async review(actor, uid, { decision, note = "" }) {
    requireAdminActor(actor);
    if (actor.uid === uid) throw new AuthError("forbidden", "You cannot review your own application.", 403);
    if (decision === "rejected" && note.trim().length < 5) throw new AuthError("reason-required", "A reason is required to reject an application.", 400);

    const db = getDb();
    const appRef = db.collection(COL).doc(uid);
    const userRef = db.collection("users").doc(uid);
    const promoted = await db.runTransaction(async (tx) => {
      const [appSnap, userSnap] = await Promise.all([tx.get(appRef), tx.get(userRef)]);
      if (!appSnap.exists) throw new AuthError("not-found", "Application not found.", 404);
      const app = appSnap.data();
      const allowed = APPLICATION_REVIEW_TRANSITIONS[app.status] ?? [];
      if (!allowed.includes(decision)) throw new AuthError("bad-transition", "This application has already been decided.", 409);
      if (decision === "approved") {
        if (!userSnap.exists) throw new AuthError("not-found", "Applicant account not found.", 404);
        if (userSnap.data().accountStatus !== "active") throw new AuthError("inactive", "The applicant's account is not active.", 409);
        if (userSnap.data().role === "host") throw new AuthError("already-host", "This person is already a host.", 409);
      }

      tx.update(appRef, {
        status: decision,
        reviewedAt: FieldValue.serverTimestamp(),
        reviewedBy: actor.uid,
        reviewNote: note || null,
        reviewHistory: [...(app.reviewHistory ?? []), { action: decision, from: app.status, by: actor.uid, byName: actor.fullName ?? null, at: Timestamp.now(), note: note || null }],
      });
      const grant = decision === "approved" && userSnap.data().role === "guest";
      if (grant) tx.update(userRef, { role: "host", updatedAt: FieldValue.serverTimestamp() });
      tx.create(auditRef(db), auditEntry(actor, { action: `hostApplication.${decision}`, collection: "hostApplications", targetId: uid, previous: { status: app.status, role: userSnap.data()?.role ?? null }, next: { status: decision, role: grant ? "host" : userSnap.data()?.role ?? null }, reason: note }));
      return grant;
    });
    // The custom claim lets Firestore rules recognise the role. Sessions read the role from the profile.
    if (promoted) await getFirebaseAdmin().auth.setCustomUserClaims(uid, { role: "host" });
    return toApplication(await appRef.get());
  },

  // Internal notes are visible to admins only (toApplication never includes them).
  async addNote(actor, uid, text) {
    requireAdminActor(actor);
    const db = getDb();
    const ref = db.collection(COL).doc(uid);
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists) throw new AuthError("not-found", "Application not found.", 404);
      tx.update(ref, { internalNotes: [...(snap.data().internalNotes ?? []), { by: actor.uid, byName: actor.fullName ?? null, text, at: Timestamp.now() }] });
    });
    return { ok: true };
  },
};