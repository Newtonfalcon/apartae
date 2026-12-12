// src/services/adminPayment.service.js
// READ-ONLY view of payments/{id}. There is deliberately no function here (or route) that creates, edits
// or marks a payment successful: only the future payment provider integration may write verified records.
// Expected record: { reference, bookingId, bookingReference, guestUid, guestName, amount, currency,
// provider, status, verified, platformFee, createdAt }.
import "server-only";
import { iso } from "@/lib/server/db";
import { listDocs } from "@/lib/server/query";
import { LIST_LIMIT } from "@/lib/admin/constants";

export const PAYMENT_STATUSES = ["pending", "succeeded", "failed", "refunded"];

const toPayment = (s) => {
  const d = s.data();
  return { id: s.id, reference: d.reference ?? s.id, bookingId: d.bookingId ?? null, bookingReference: d.bookingReference ?? null, guestName: d.guestName ?? "Guest", amount: Number(d.amount) || 0, currency: d.currency ?? "NGN", provider: d.provider ?? null, status: d.status, verified: d.verified === true, createdAt: iso(d.createdAt) };
};

export const adminPaymentService = {
  async list({ status } = {}) {
    const filters = PAYMENT_STATUSES.includes(status) ? [["status", status]] : [];
    return (await listDocs("payments", { filters, orderField: "createdAt", limit: LIST_LIMIT })).map(toPayment);
  },
};
