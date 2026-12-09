// scripts/review.mjs
// Operator tool for approving host applications and property listings until the admin dashboard exists.
// It applies the same rules as the server code: allowed transitions only, and approval grants the host role.
//   node --env-file=.env.local scripts/review.mjs application applicant@example.com approved
//   node --env-file=.env.local scripts/review.mjs application applicant@example.com rejected "Reason shown to the applicant"
//   node --env-file=.env.local scripts/review.mjs property <propertyId> published
//   node --env-file=.env.local scripts/review.mjs property <propertyId> rejected "Add clearer photos"
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const [kind, target, decision, note = ""] = process.argv.slice(2);
const APPLICATION = { pending: ["under_review", "approved", "rejected"], under_review: ["approved", "rejected"] };
const PROPERTY = { pending_review: ["published", "rejected"], published: ["suspended"], suspended: ["published"] };

if (!["application", "property"].includes(kind) || !target || !decision) {
  console.error("Usage: node --env-file=.env.local scripts/review.mjs <application|property> <email|propertyId> <decision> [note]");
  process.exit(1);
}
const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;
if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
  console.error("Missing FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL or FIREBASE_PRIVATE_KEY.");
  process.exit(1);
}
const app = getApps()[0] ?? initializeApp({
  credential: cert({ projectId: FIREBASE_PROJECT_ID, clientEmail: FIREBASE_CLIENT_EMAIL, privateKey: FIREBASE_PRIVATE_KEY.trim().replace(/^["']|["']$/g, "").replace(/\\n/g, "\n") }),
});
const db = getFirestore(app);
const auth = getAuth(app);

if (kind === "application") {
  const user = await auth.getUserByEmail(target);
  const appRef = db.collection("hostApplications").doc(user.uid);
  const userRef = db.collection("users").doc(user.uid);
  const promoted = await db.runTransaction(async (tx) => {
    const [a, u] = await Promise.all([tx.get(appRef), tx.get(userRef)]);
    if (!a.exists) throw new Error("No application found for that email.");
    if (!(APPLICATION[a.data().status] ?? []).includes(decision)) throw new Error(`Cannot move an application from "${a.data().status}" to "${decision}".`);
    tx.update(appRef, { status: decision, reviewedAt: FieldValue.serverTimestamp(), reviewedBy: "operator-script", reviewNote: note || null });
    const grant = decision === "approved" && u.exists && u.data().role === "guest";
    if (grant) tx.update(userRef, { role: "host", updatedAt: FieldValue.serverTimestamp() });
    return grant;
  });
  if (promoted) await auth.setCustomUserClaims(user.uid, { role: "host" });
  console.log(`Application for ${target} is now "${decision}".${promoted ? " Host role granted." : ""}`);
} else {
  const ref = db.collection("properties").doc(target);
  await db.runTransaction(async (tx) => {
    const p = await tx.get(ref);
    if (!p.exists) throw new Error("Property not found.");
    if (!(PROPERTY[p.data().status] ?? []).includes(decision)) throw new Error(`Cannot move a listing from "${p.data().status}" to "${decision}".`);
    tx.update(ref, { status: decision, reviewedAt: FieldValue.serverTimestamp(), reviewedBy: "operator-script", rejectionReason: decision === "published" ? null : note || null, updatedAt: FieldValue.serverTimestamp() });
  });
  console.log(`Property ${target} is now "${decision}".`);
}