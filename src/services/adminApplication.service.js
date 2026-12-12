// src/services/adminApplication.service.js
// Admin reads of hostApplications/{uid}. Decisions and notes live in hostApplicationService.review/addNote.
import "server-only";
import { getDb, iso } from "@/lib/server/db";
import { listDocs, usersByIds } from "@/lib/server/query";
import { listAuditFor } from "@/lib/server/audit";
import { APPLICATION_STATUS_KEYS, LIST_LIMIT } from "@/lib/admin/constants";

const hist = (h) => ({ action: h.action, from: h.from ?? null, by: h.by, byName: h.byName ?? "Admin", at: iso(h.at), note: h.note ?? null });

function toAdminApplication(snap) {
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
    attempts: d.attempts ?? 1,
    submittedAt: iso(d.submittedAt),
    reviewedAt: iso(d.reviewedAt),
    reviewedBy: d.reviewedBy ?? null,
    reviewNote: d.reviewNote ?? null,
    reviewHistory: (d.reviewHistory ?? []).map(hist),
    internalNotes: (d.internalNotes ?? []).map((n) => ({ by: n.by, byName: n.byName ?? "Admin", text: n.text, at: iso(n.at) })),
  };
}

export const adminApplicationService = {
  async list({ status } = {}) {
    const filters = APPLICATION_STATUS_KEYS.includes(status) ? [["status", status]] : [];
    const docs = await listDocs("hostApplications", { filters, orderField: "submittedAt", limit: LIST_LIMIT });
    return docs.map(toAdminApplication);
  },

  async get(uid) {
    const snap = await getDb().collection("hostApplications").doc(uid).get();
    if (!snap.exists) return null;
    const application = toAdminApplication(snap);
    const [account, audit] = await Promise.all([usersByIds([uid]), listAuditFor(uid)]);
    return { application, account: account.get(uid) ?? null, audit };
  },
};
