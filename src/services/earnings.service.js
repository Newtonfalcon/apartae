// src/services/earnings.service.js
// Server-only, READ-ONLY view of payments/{id}. Hosts can never create or edit payment records.
// Records are written by the future payment system with { hostId, amount, status, bookingReference, createdAt }.
// status: "pending" (earned, not yet paid out) | "paid_out".
import "server-only";
import { getDb, iso } from "@/lib/server/db";

export function summarize(payments) {
  const sum = (status) => payments.filter((p) => p.status === status).reduce((t, p) => t + p.amount, 0);
  return { pending: sum("pending"), paidOut: sum("paid_out"), total: sum("pending") + sum("paid_out") };
}

export const earningsService = {
  async listForHost(hostId) {
    const snap = await getDb().collection("payments").where("hostId", "==", hostId).limit(200).get();
    return snap.docs
      .map((d) => ({ id: d.id, amount: Number(d.data().amount) || 0, status: d.data().status, bookingReference: d.data().bookingReference ?? null, createdAt: iso(d.data().createdAt) }))
      .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  },
};
