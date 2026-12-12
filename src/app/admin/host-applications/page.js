// src/app/admin/host-applications/page.js
import { Suspense } from "react";
import Link from "next/link";
import AdminTable, { Td } from "@/components/admin/AdminTable";
import Badge from "@/components/admin/Badge";
import FilterChips from "@/components/admin/FilterChips";
import EmptyState from "@/components/guest/EmptyState";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireAdmin } from "@/lib/admin/access";
import { APPLICATION_STATUS_KEYS } from "@/lib/admin/constants";
import { APPLICATION_STATUS, PROPERTY_TYPE_LABEL } from "@/lib/host/constants";
import { formatDay } from "@/lib/bookings/format";
import { adminApplicationService } from "@/services/adminApplication.service";

export const metadata = { title: "Host applications" };

export default function AdminApplicationsPage({ searchParams }) {
  return <Suspense fallback={<PageSkeleton />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }) {
  const { status } = await searchParams;
  await requireAdmin("/admin/host-applications");
  const active = APPLICATION_STATUS_KEYS.includes(status) ? status : undefined;
  const applications = await adminApplicationService.list({ status: active });
  return (
    <div className="space-y-6">
      <FilterChips basePath="/admin/host-applications" active={active} label="Filter applications by status" options={APPLICATION_STATUS_KEYS.map((k) => ({ key: k, label: APPLICATION_STATUS[k].label }))} />
      {applications.length === 0 ? (
        <EmptyState title="No applications" text={active ? "No applications have this status." : "Host applications will appear here when people apply."} cta={null} />
      ) : (
        <AdminTable headers={["Applicant", "Property", "Properties", "Status", "Submitted"]}>
          {applications.map((a) => (
            <tr key={a.id}>
              <Td><Link href={`/admin/host-applications/${a.id}`} className="font-semibold underline-offset-4 hover:underline">{a.fullName}</Link><span className="block text-sm text-mute">{a.email}</span></Td>
              <Td>{a.propertyLocation}<span className="block text-sm text-mute">{PROPERTY_TYPE_LABEL[a.propertyType]}, {a.bedrooms} bed</span></Td>
              <Td>{a.propertyCount}</Td>
              <Td><Badge meta={APPLICATION_STATUS[a.status]} /></Td>
              <Td className="whitespace-nowrap text-mute">{formatDay(a.submittedAt)}</Td>
            </tr>
          ))}
        </AdminTable>
      )}
    </div>
  );
}