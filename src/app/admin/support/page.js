// src/app/admin/support/page.js
import { Suspense } from "react";
import FilterChips from "@/components/admin/FilterChips";
import SupportManager from "@/components/admin/SupportManager";
import EmptyState from "@/components/guest/EmptyState";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireAdmin } from "@/lib/admin/access";
import { SUPPORT_STATUS, SUPPORT_STATUS_KEYS } from "@/lib/admin/constants";
import { adminSupportService } from "@/services/adminSupport.service";

export const metadata = { title: "Support" };

export default function AdminSupportPage({ searchParams }) {
  return <Suspense fallback={<PageSkeleton />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }) {
  const { status } = await searchParams;
  await requireAdmin("/admin/support");
  const active = SUPPORT_STATUS_KEYS.includes(status) ? status : undefined;
  const [requests, admins] = await Promise.all([adminSupportService.list({ status: active }), adminSupportService.admins()]);
  return (
    <div className="space-y-6">
      <FilterChips basePath="/admin/support" active={active} label="Filter requests by status" options={SUPPORT_STATUS_KEYS.map((k) => ({ key: k, label: SUPPORT_STATUS[k].label }))} />
      {requests.length === 0 ? (
        <EmptyState title="No support requests" text={active ? "No requests have this status." : "Requests that guests and hosts send from their dashboards will appear here."} cta={null} />
      ) : (
        <ul className="space-y-4">{requests.map((r) => <SupportManager key={r.id} request={r} admins={admins} />)}</ul>
      )}
    </div>
  );
}