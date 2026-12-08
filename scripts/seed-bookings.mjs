// scripts/seed-bookings.mjs
// DEVELOPMENT ONLY. Writes clearly-marked sample bookings (seed: true) for one existing user so the
// guest dashboard can be tried before the booking engine exists. Never run against production data.
// Usage: node --env-file=.env.local scripts/seed-bookings.mjs guest@example.com
// Remove later with: node --env-file=.env.local scripts/seed-bookings.mjs guest@example.com --clear
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, Timestamp, getFirestore } from "firebase-admin/firestore";

const [email, flag] = process.argv.slice(2);
if (!email) {
  console.error("Usage: node --env-file=.env.local scripts/seed-bookings.mjs <email> [--clear]");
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
const user = await getAuth(app).getUserByEmail(email);
const col = db.collection("bookings");

if (flag === "--clear") {
  const old = await col.where("guestUid", "==", user.uid).where("seed", "==", true).get();
  await Promise.all(old.docs.map((d) => d.ref.delete()));
  console.log(`Removed ${old.size} seeded bookings for ${email}.`);
  process.exit(0);
}

const day = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const ago = (days, hours = 0) => Timestamp.fromMillis(Date.now() - days * 86_400_000 - hours * 3_600_000);

const stays = {
  "palm-court-two-bedroom": { title: "Palm Court two-bedroom", area: "Lekki", price: 85000 },
  "admiralty-waterfront-suite": { title: "Admiralty waterfront suite", area: "Victoria Island", price: 120000 },
  "bourdillon-garden-flat": { title: "Bourdillon garden flat", area: "Ikoyi", price: 180000 },
  "allen-avenue-studio": { title: "Allen Avenue studio", area: "Ikeja", price: 55000 },
  "chevron-drive-loft": { title: "Chevron Drive loft", area: "Lekki", price: 95000 },
  "sabo-corner-one-bed": { title: "Sabo corner one-bed", area: "Yaba", price: 48000 },
};

// [slug, status, checkInOffset, nights, guests, createdDaysAgo, extra]
const plan = [
  ["admiralty-waterfront-suite", "awaiting_payment", 12, 3, 2, 2, {}],
  ["palm-court-two-bedroom", "confirmed", 25, 4, 4, 6, { managedBy: "host", hostName: "Chidi" }],
  ["chevron-drive-loft", "pending", 40, 2, 3, 0, {}],
  ["bourdillon-garden-flat", "completed", -30, 3, 5, 45, {}],
  ["allen-avenue-studio", "declined", 10, 2, 2, 8, {}],
  ["sabo-corner-one-bed", "expired", 5, 2, 2, 20, {}],
  ["palm-court-two-bedroom", "cancelled", -10, 2, 2, 30, { cancelReason: "Change of travel plans" }],
];

for (const [slug, status, inOffset, nights, guests, created, extra] of plan) {
  const s = stays[slug];
  const history = [{ status: "pending", at: ago(created) }];
  if (status !== "pending") history.push({ status, at: ago(Math.max(created - 1, 0), 3) });
  await col.add({
    seed: true,
    guestUid: user.uid,
    propertySlug: slug,
    propertyTitle: s.title,
    propertyArea: s.area,
    checkIn: day(inOffset),
    checkOut: day(inOffset + nights),
    guests,
    nights,
    nightlyPrice: s.price,
    serviceFee: Math.round(s.price * nights * 0.05),
    total: s.price * nights + Math.round(s.price * nights * 0.05),
    status,
    managedBy: "apartae",
    statusHistory: history,
    createdAt: history[0].at,
    updatedAt: history.at(-1).at,
    ...extra,
  });
}
console.log(`Seeded ${plan.length} sample bookings for ${email} (marked seed: true).`);
