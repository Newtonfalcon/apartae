// scripts/set-role.mjs
// Trusted operator tool for the first admin and for approved host promotions.
// Usage: node --env-file=.env.local scripts/set-role.mjs user@example.com admin
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const [email, role] = process.argv.slice(2);
if (!email || !["guest", "host", "admin"].includes(role)) {
  console.error("Usage: node --env-file=.env.local scripts/set-role.mjs <email> <guest|host|admin>");
  process.exit(1);
}

const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;
if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
  console.error("Missing FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL or FIREBASE_PRIVATE_KEY.");
  process.exit(1);
}

const app = getApps()[0] ?? initializeApp({
  credential: cert({
    projectId: FIREBASE_PROJECT_ID,
    clientEmail: FIREBASE_CLIENT_EMAIL,
    privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  }),
});

const auth = getAuth(app);
const user = await auth.getUserByEmail(email);
await getFirestore(app).collection("users").doc(user.uid).set(
  { role, updatedAt: FieldValue.serverTimestamp() },
  { merge: true }
);
await auth.setCustomUserClaims(user.uid, { role });
await auth.revokeRefreshTokens(user.uid);
console.log(`Set ${email} (${user.uid}) to "${role}". They must log in again.`);