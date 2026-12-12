// src/services/admin.service.js
// Platform overview and the header notification count. Every number comes from Firestore aggregation
// queries (one billed read each), never from downloading whole collections.
import "server-only";
import { AggregateField } from "firebase-admin/firestore";
import { getDb, iso } from "@/lib/server/db";
import { countOf } from "@/lib/server/query";
import { listRecentAudit } from "@/lib/server/audit";

export const adminService = {
  async attention() {
    const db = getDb();
    const [applications, properties, support] = await Promise.all([
      countOf(db.collection("hostApplications").where("status", "==", "pending")),
      countOf(db.collection("properties").where("status", "==", "pending_review")),
      countOf(db.collection("supportRequests").where("status", "==", "open")),
    ]);
    return { applications, properties, support, total: applications + properties + support };
  },

  async overview() {
    const db = getDb();
    const users = db.collection("users");
    const props = db.collection("properties");
    const bookings = db.collection("bookings");
    const verified = db.collection("payments").where("status", "==", "succeeded").where("verified", "==", true);

    const [totalUsers, guests, hosts, admins, totalProps, published, pendingProps, pendingApps, totalBookings, confirmed, pendingBookings, support, revenueSnap] = await Promise.all([
      countOf(users), countOf(users.where("role", "==", "guest")), countOf(users.where("role", "==", "host")), countOf(users.where("role", "==", "admin")),
      countOf(props), countOf(props.where("status", "==", "published")), countOf(props.where("status", "==", "pending_review")),
      countOf(db.collection("hostApplications").where("status", "==", "pending")),
      countOf(bookings), countOf(bookings.where("status", "==", "confirmed")), countOf(bookings.where("status", "==", "pending")),
      countOf(db.collection("supportRequests").where("status", "==", "open")),
      verified.aggregate({ revenue: AggregateField.sum("platformFee"), payments: AggregateField.count() }).get(),
    ]);

    const [recentUsers, submissions, recentBookings, recentAudit] = await Promise.all([
      users.orderBy("createdAt", "desc").limit(5).get(),
      props.where("status", "==", "pending_review").limit(20).get(),
      bookings.orderBy("createdAt", "desc").limit(5).get(),
      listRecentAudit(6),
    ]);
    const rev = revenueSnap.data();

    return {
      counts: { totalUsers, guests, hosts, admins, totalProps, published, pendingProps, pendingApps, totalBookings, confirmed, pendingBookings, support },
      // Revenue exists only when verified, succeeded payment records exist. Otherwise null (never estimated).
      revenue: rev.payments > 0 ? { platformRevenue: rev.revenue ?? 0, verifiedPayments: rev.payments } : null,
      recentUsers: recentUsers.docs.map((s) => ({ uid: s.id, fullName: s.data().fullName, email: s.data().email, role: s.data().role, createdAt: iso(s.data().createdAt) })),
      submissions: submissions.docs
        .map((s) => ({ id: s.id, title: s.data().title, area: s.data().area ?? "", submittedAt: iso(s.data().submittedAt) }))
        .sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""))
        .slice(0, 5),
      recentBookings: recentBookings.docs.map((s) => ({ id: s.id, reference: s.data().reference ?? `APT-${s.id.slice(0, 6).toUpperCase()}`, propertyTitle: s.data().propertyTitle, guestName: s.data().guestName ?? "Guest", status: s.data().status, createdAt: iso(s.data().createdAt) })),
      recentAudit,
    };
  },
};
