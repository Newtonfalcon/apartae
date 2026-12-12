// src/app/admin/payments/page.js
import { Suspense } from "react";
import { CreditCard } from "lucide-react";
import AdminTable, { Td } from "@/components/admin/AdminTable";
import Badge from "@/components/admin/Badge";
import FilterChips from "@/components/admin/FilterChips";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireAdmin } from "@/lib/admin/access";
import { formatDay } from "@/lib/bookings/format";
import { formatNaira } from "@/lib/utils/format";
import { PAYMENT_STATUSES, adminPaymentService } from "@/services/adminPayment.service";

export const metadata = { title: "Payments" };

const TONE = { succeeded: "good", pending: "pending", failed: "bad", refunded: "neutral" };

export default function AdminPaymentsPage({ searchParams }) {
  return <Suspense fallback={<PageSkeleton />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }) {
  const { status } = await searchParams;
  await requireAdmin("/admin/payments");
  const active = PAYMENT_STATUSES.includes(status) ? status : undefined;
  const payments = await adminPaymentService.list({ status: active });

  if (payments.length === 0 && !active) {
    return (
      <div className="max-w-xl rounded-2xl bg-sand p-8">
        <CreditCard className="size-6" />
        <p className="mt-4 font-semibold">Payments are not set up yet</p>
        <p className="mt-1 text-mute">No payment records exist. They will appear here once a payment provider is integrated and guests pay for accepted bookings. Nothing on this page is estimated, and payments can only ever be marked successful from verified provider data, never manually.</p>
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <FilterChips basePath="/admin/payments" active={active} label="Filter payments by status" options={PAYMENT_STATUSES.map((k) => ({ key: k, label: k[0].toUpperCase() + k.slice(1) }))} />
      {payments.length === 0 ? <p className="text-mute">No payments have this status.</p> : (
        <AdminTable headers={["Reference", "Booking", "Guest", "Amount", "Provider", "Status", "Date"]}>
          {payments.map((p) => (
            <tr key={p.id}>
              <Td className="font-medium">{p.reference}</Td>
              <Td>{p.bookingReference ?? "None"}</Td>
              <Td>{p.guestName}</Td>
              <Td className="whitespace-nowrap">{formatNaira(p.amount)}</Td>
              <Td>{p.provider ?? "Unknown"}</Td>
              <Td><Badge meta={{ label: `${p.status[0].toUpperCase()}${p.status.slice(1)}${p.status === "succeeded" && !p.verified ? " (unverified)" : ""}`, tone: TONE[p.status] ?? "neutral" }} /></Td>
              <Td className="whitespace-nowrap text-mute">{formatDay(p.createdAt)}</Td>
            </tr>
          ))}
        </AdminTable>
      )}
      <p className="text-sm text-mute">This list is read-only. Revenue on the overview counts only succeeded payments that the provider has verified.</p>
    </div>
  );
}