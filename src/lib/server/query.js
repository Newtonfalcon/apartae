// src/lib/server/query.js
// Small helpers so admin lists stay cheap: counts use aggregation (one billed read), lists are limited,
// and equality-filtered lists are sorted in memory so no composite indexes are required.
import "server-only";
import { getDb } from "./db";

export const countOf = async (query) => (await query.count().get()).data().count;

const ms = (v) => (v?.toMillis ? v.toMillis() : typeof v === "string" ? Date.parse(v) || 0 : 0);

export async function listDocs(name, { filters = [], orderField, limit = 50 }) {
  const col = getDb().collection(name);
  if (filters.length === 0) return (await col.orderBy(orderField, "desc").limit(limit).get()).docs;
  let q = col;
  for (const [field, value] of filters) q = q.where(field, "==", value);
  const snap = await q.limit(200).get();
  return snap.docs.sort((a, b) => ms(b.data()[orderField]) - ms(a.data()[orderField])).slice(0, limit);
}

// uid -> { uid, fullName, email, role, accountStatus } using one batched read.
export async function usersByIds(ids) {
  const unique = [...new Set(ids.filter(Boolean))];
  const map = new Map();
  if (unique.length === 0) return map;
  const db = getDb();
  const snaps = await db.getAll(...unique.map((id) => db.collection("users").doc(id)));
  for (const s of snaps) if (s.exists) {
    const d = s.data();
    map.set(s.id, { uid: s.id, fullName: d.fullName, email: d.email, role: d.role, accountStatus: d.accountStatus });
  }
  return map;
}