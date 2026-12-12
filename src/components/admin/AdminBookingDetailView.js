// src/components/admin/AdminBookingDetailView.js
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import BookingStatusBadge from "@/components/guest/BookingStatusBadge";
import BookingTimeline from "@/components/guest/BookingTimeline";
import PriceBreakdown from "@/components/guest/PriceBreakdown";
import AdminActions from "./AdminActions";
import AuditHistory from "./AuditHistory";
import DefList from "./DefList";
import { formatDate, formatDay, formatStamp } from "@/lib/bookings/format";
import { formatNaira } from "@/lib/utils/format";

const person = (p, fallback) => (p ? <Link href={`/admin/users/${p.uid}`} className="underline underline-offset-4">{p.fullName}</Link> : fallback);

export default function AdminBookingDetailView({ data }) {
  const { booking: b, guest, host, payments, audit, overrides } = data;
  const actions = overrides.map((status) => ({ key: status, label: `Set to ${status}`, body: { status }, variant: "danger", reason: true, help: "Closes the booking. It cannot be confirmed or marked paid from here, and the original status is preserved in the record." }));
  return (
    <div className="space-y-12">
      <div>
        <Link href="/admin/bookings" className="inline-flex items-center gap-2 text-[0.95rem] text-mute transition-colors hover:text-ink"><ArrowLeft className="size-4" /> All bookings</Link>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <h2 className="display text-[clamp(1.7rem,3vw,2.3rem)]">{b.reference}</h2>
          <BookingStatusBadge status={b.status} />
        </div>
        <p className="mt-2 text-mute">{b.propertyTitle}. Created {formatStamp(b.createdAt)}</p>
      </div>

      {b.statusOverride && <p className="max-w-2xl rounded-2xl bg-sand p-5">Status overridden from <strong>{b.statusOverride.from}</strong> to <strong>{b.statusOverride.to}</strong> on {formatStamp(b.statusOverride.at)}. Reason: {b.statusOverride.reason}</p>}

      <section className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-5">
          <h3 className="mb-4 font-semibold">Stay</h3>
          <DefList columns="grid-cols-2" items={[["Check in", formatDate(b.checkIn)], ["Check out", formatDate(b.checkOut)], ["Nights", b.nights], ["Guests", b.guests], ["Property", b.propertyId ? <Link key="p" href={`/admin/properties/${b.propertyId}`} className="underline underline-offset-4">{b.propertyTitle}</Link> : b.propertyTitle], ["Amount", formatNaira(b.total)]]} />
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <h3 className="mb-4 font-semibold">People</h3>
          <DefList columns="grid-cols-1" items={[["Guest", <span key="g">{person(guest, b.guestName)}{guest ? <span className="text-mute"> {guest.email}</span> : null}</span>], ["Host", <span key="h">{person(host, "Unknown host")}{host ? <span className="text-mute"> {host.email}</span> : null}</span>]]} />
        </div>
      </section>

      <section className="grid gap-10 lg:grid-cols-2">
        <div>
          <h3 className="heading text-[1.35rem]">Price</h3>
          <div className="mt-4 max-w-md"><PriceBreakdown booking={b} /></div>
        </div>
        <div>
          <h3 className="heading text-[1.35rem]">Payment</h3>
          {payments.length === 0 ? (
            <p className="mt-3 text-mute">No payment record exists for this booking. Payment status will appear here once payments are integrated.</p>
          ) : (
            <ul className="mt-4 border-b border-line">
              {payments.map((p) => <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-3"><span>{p.reference} <span className="text-mute">{p.provider}</span></span><span>{formatNaira(p.amount)} <span className="text-mute">{p.status}{p.verified ? ", verified" : ", unverified"}</span></span></li>)}
            </ul>
          )}
        </div>
      </section>

      <section>
        <h3 className="heading text-[1.35rem]">Timeline</h3>
        <div className="mt-4"><BookingTimeline booking={b} /></div>
      </section>

      <section>
        <h3 className="heading text-[1.35rem]">Administrative override</h3>
        {actions.length > 0 ? (
          <div className="mt-4"><AdminActions endpoint={`/api/admin/bookings/${b.id}/override`} actions={actions} /></div>
        ) : (
          <p className="mt-3 max-w-xl text-mute">This booking is {b.status.replace("_", " ")} and cannot be overridden. Overrides only close open bookings, and never confirm them or mark them paid.</p>
        )}
      </section>
      <AuditHistory entries={audit} />
    </div>
  );
}
