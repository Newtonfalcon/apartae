// src/app/admin/properties/page.js
import { Suspense } from "react";
import Link from "next/link";
import AdminTable, { Td } from "@/components/admin/AdminTable";
import FilterChips from "@/components/admin/FilterChips";
import EmptyState from "@/components/guest/EmptyState";
import PageSkeleton from "@/components/guest/PageSkeleton";
import PropertyStatusBadge from "@/components/host/PropertyStatusBadge";
import { requireAdmin } from "@/lib/admin/access";
import { PROPERTY_STATUS, PROPERTY_STATUS_KEYS } from "@/lib/host/constants";
import { formatDay } from "@/lib/bookings/format";
import { formatNaira } from "@/lib/utils/format";
import { adminPropertyService } from "@/services/adminProperty.service";

export const metadata = { title: "Properties" };

export default function AdminPropertiesPage({ searchParams }) {
  return <Suspense fallback={<PageSkeleton />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }) {
  const { status } = await searchParams;
  await requireAdmin("/admin/properties");
  const active = PROPERTY_STATUS_KEYS.includes(status) ? status : undefined;
  const properties = await adminPropertyService.list({ status: active });
  return (
    <div className="space-y-6">
      <FilterChips basePath="/admin/properties" active={active} label="Filter properties by status" options={PROPERTY_STATUS_KEYS.map((k) => ({ key: k, label: PROPERTY_STATUS[k].label }))} />
      {properties.length === 0 ? (
        <EmptyState title="No properties" text={active ? "No listings have this status." : "Listings submitted by hosts will appear here for review."} cta={null} />
      ) : (
        <AdminTable headers={["Property", "Host", "Status", "Price", "Updated"]}>
          {properties.map((p) => (
            <tr key={p.id}>
              <Td><Link href={`/admin/properties/${p.id}`} className="font-semibold underline-offset-4 hover:underline">{p.title || "Untitled listing"}</Link><span className="block text-sm text-mute">{[p.area, p.city].filter(Boolean).join(", ") || "No location"}</span></Td>
              <Td>{p.host ? p.host.fullName : <span className="text-mute">Unknown</span>}</Td>
              <Td><PropertyStatusBadge status={p.status} />{p.featured && <span className="ml-2 text-xs text-mute">Featured</span>}</Td>
              <Td>{p.nightlyPrice ? formatNaira(p.nightlyPrice) : <span className="text-mute">Not set</span>}</Td>
              <Td className="whitespace-nowrap text-mute">{formatDay(p.updatedAt)}</Td>
            </tr>
          ))}
        </AdminTable>
      )}
      <p className="text-sm text-mute">Showing the 50 most recently updated.</p>
    </div>
  );
}