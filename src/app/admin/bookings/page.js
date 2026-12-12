// src/app/admin/bookings/page.js
import { Suspense } from "react";
import Link from "next/link";
import AdminTable, { Td } from "@/components/admin/AdminTable";
import FilterChips from "@/components/admin/FilterChips";
import BookingStatusBadge from "@/components/guest/BookingStatusBadge";
import EmptyState from "@/components/guest/EmptyState";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireAdmin } from "@/lib/admin/access";
import { STATUS, STATUS_KEYS, formatRange } from "@/lib/bookings/format";
import { formatNaira } from "@/lib/utils/format";
import { adminBookingService } from "@/services/adminBooking.service";

export const metadata = { title: "Bookings" };

export default function AdminBookingsPage({ searchParams }) {
  return <Suspense fallback={<PageSkeleton />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }) {
  const { status } = await searchParams;
  await requireAdmin("/admin/bookings");
  const active = STATUS_KEYS.includes(status) ? status : undefined;
  const bookings = await adminBookingService.list({ status: active });
  return (
    <div className="space-y-6">
      <FilterChips basePath="/admin/bookings" active={active} label="Filter bookings by status" options={STATUS_KEYS.map((k) => ({ key: k, label: STATUS[k].label }))} />
      {bookings.length === 0 ? (
        <EmptyState title="No bookings" text={active ? "No bookings have this status." : "Bookings will appear here once guests start requesting stays."} cta={null} />
      ) : (
        <AdminTable headers={["Booking", "Guest", "Host", "Dates", "Amount", "Status", "Payment"]}>
          {bookings.map((b) => (
            <tr key={b.id}>
              <Td><Link href={`/admin/bookings/${b.id}`} className="font-semibold underline-offset-4 hover:underline">{b.reference}</Link><span className="block text-sm text-mute">{b.propertyTitle}</span></Td>
              <Td>{b.guestName}</Td>
              <Td>{b.host ? b.host.fullName : <span className="text-mute">Unknown</span>}</Td>
              <Td className="whitespace-nowrap">{formatRange(b.checkIn, b.checkOut)}<span className="block text-sm text-mute">{b.guests} {b.guests === 1 ? "guest" : "guests"}</span></Td>
              <Td className="whitespace-nowrap">{formatNaira(b.total)}</Td>
              <Td><BookingStatusBadge status={b.status} /></Td>
              <Td className="text-[0.95rem]">{b.payments.length ? b.payments.map((p) => p.status).join(", ") : <span className="text-mute">No record</span>}</Td>
            </tr>
          ))}
        </AdminTable>
      )}
      <p className="text-sm text-mute">Showing the 50 most recent.</p>
    </div>
  );
}