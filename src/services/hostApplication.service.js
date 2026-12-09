// src/services/hostApplication.service.js
// Server-only host applications: hostApplications/{uid}. The document id IS the applicant's uid,
// so one person can only ever have one application document.
import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getDb, iso, requireAdminActor } from "@/lib/server/db";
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

  // Admin-only. Approval updates the application AND grants the host role in one transaction.
  async review(actor, uid, { decision, note = "" }) {
    requireAdminActor(actor);
    if (actor.uid === uid) throw new AuthError("forbidden", "You cannot review your own application.", 403);

    const db = getDb();
    const appRef = db.collection(COL).doc(uid);
    const userRef = db.collection("users").doc(uid);
    const promoted = await db.runTransaction(async (tx) => {
      const [appSnap, userSnap] = await Promise.all([tx.get(appRef), tx.get(userRef)]);
      if (!appSnap.exists) throw new AuthError("not-found", "Application not found.", 404);
      const allowed = APPLICATION_REVIEW_TRANSITIONS[appSnap.data().status] ?? [];
      if (!allowed.includes(decision)) throw new AuthError("bad-transition", "This application has already been decided.", 409);
      if (decision === "approved" && !userSnap.exists) throw new AuthError("not-found", "Applicant account not found.", 404);

      tx.update(appRef, { status: decision, reviewedAt: FieldValue.serverTimestamp(), reviewedBy: actor.uid, reviewNote: note || null });
      const grant = decision === "approved" && userSnap.data().role === "guest";
      if (grant) tx.update(userRef, { role: "host", updatedAt: FieldValue.serverTimestamp() });
      return grant;
    });
    // The custom claim lets Firestore rules recognise the role. Sessions read the role from the profile.
    if (promoted) await getFirebaseAdmin().auth.setCustomUserClaims(uid, { role: "host" });
    return toApplication(await appRef.get());
  },
};
