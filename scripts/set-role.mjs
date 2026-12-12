// scripts/set-role.mjs
// SERVER-ONLY provisioning of roles, including the very first administrator. There is no admin sign-up page
// and no first-user-becomes-admin logic: admin privileges can only be granted by someone who holds the
// Firebase service-account credentials, by running this script from a trusted machine or CI job.
//
//   Dry run (shows what would happen, changes nothing):
//     node --env-file=.env.local scripts/set-role.mjs <email-or-firebase-uid> admin
//   Apply:
//     node --env-file=.env.local scripts/set-role.mjs <email-or-firebase-uid> admin --confirm
//
// The person must already have registered and verified their email. Granting admin ends their existing
// sessions so the new privileges start from a fresh sign-in, and writes an entry to adminAuditLogs.
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const [who, role, flag] = process.argv.slice(2);
if (!who || !["guest", "host", "admin"].includes(role)) {
  console.error("Usage: node --env-file=.env.local scripts/set-role.mjs <email-or-uid> <guest|host|admin> [--confirm]");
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
const auth = getAuth(app);
const db = getFirestore(app);

const user = who.includes("@") ? await auth.getUserByEmail(who) : await auth.getUser(who);
const ref = db.collection("users").doc(user.uid);
const snap = await ref.get();
if (!snap.exists) {
  console.error(`No Apartae profile exists for ${user.email}. Ask them to sign in once, then run this again.`);
  process.exit(1);
}
if (role === "admin" && !user.emailVerified) {
  console.error(`${user.email} has not verified their email. Admin access requires a verified email.`);
  process.exit(1);
}
const before = snap.data().role;
console.log(`${user.email} (${user.uid}): ${before} -> ${role}`);
if (flag !== "--confirm") {
  console.log("Dry run only. Add --confirm to apply.");
  process.exit(0);
}

await ref.update({ role, updatedAt: FieldValue.serverTimestamp() });
await auth.setCustomUserClaims(user.uid, { role });
await auth.revokeRefreshTokens(user.uid); // existing sessions end; the next sign-in carries the new role
await db.collection("adminAuditLogs").add({
  adminUid: "operator-script",
  adminName: "Operator (server script)",
  action: "role.set",
  targetCollection: "users",
  targetId: user.uid,
  previous: { role: before },
  next: { role },
  reason: "Provisioned with scripts/set-role.mjs",
  createdAt: FieldValue.serverTimestamp(),
});
console.log(`Done. ${user.email} is now "${role}" and must sign in again.`);