// src/components/guest/BookingDetailView.js
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import BookingStatusBadge from "./BookingStatusBadge";
import BookingTimeline from "./BookingTimeline";
import PriceBreakdown from "./PriceBreakdown";
import PropertyImage from "@/components/ui/PropertyImage";
import { stays } from "@/lib/data/stays";
import { NEXT_STEP, formatDate, formatStamp } from "@/lib/bookings/format";
import { SUPPORT_EMAIL } from "@/lib/guest/contact";

export default function BookingDetailView({ booking }) {
  const stay = stays.find((s) => s.slug === booking.propertySlug);
  const facts = [
    ["Check in", formatDate(booking.checkIn)],
    ["Check out", formatDate(booking.checkOut)],
    ["Nights", booking.nights],
    ["Guests", booking.guests],
  ];
  const findAnother = ["declined", "expired", "cancelled"].includes(booking.status);

  return (
    <div>
      <Link href="/guest/bookings" className="inline-flex items-center gap-2 text-[0.95rem] text-mute transition-colors hover:text-ink">
        <ArrowLeft className="size-4" /> All bookings
      </Link>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <h2 className="display text-[clamp(1.7rem,3vw,2.3rem)]">{booking.propertyTitle}</h2>
        <BookingStatusBadge status={booking.status} />
      </div>
      <p className="mt-2 text-mute">{booking.propertyArea}. Reference {booking.reference}</p>

      <PropertyImage src={stay?.cover} alt={booking.propertyTitle} tone={stay?.tone ?? 0} sizes="(min-width:1024px) 60vw, 100vw" className="mt-6 aspect-[16/8] rounded-2xl" />

      <div className="mt-6 max-w-2xl space-y-2 rounded-2xl bg-sand p-5">
        <p>{NEXT_STEP[booking.status]}</p>
        {booking.status === "cancelled" && (
          <p className="text-mute">
            {booking.cancelReason ? `Reason: ${booking.cancelReason}. ` : ""}
            {booking.updatedAt ? `Cancelled on ${formatStamp(booking.updatedAt)}.` : ""}
          </p>
        )}
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-y-6 border-t border-line pt-6 sm:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-mute">{label}</dt>
            <dd className="mt-0.5 font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <h3 className="heading text-[1.35rem]">Price details</h3>
          <div className="mt-4 max-w-md"><PriceBreakdown booking={booking} /></div>
        </section>
        <section>
          <h3 className="heading text-[1.35rem]">Booking timeline</h3>
          <div className="mt-4"><BookingTimeline booking={booking} /></div>
        </section>
      </div>

      <section className="mt-10 max-w-xl rounded-2xl border border-line bg-white p-5">
        <h3 className="font-semibold">Need help with this booking?</h3>
        <p className="mt-1 text-[0.95rem] text-mute">
          {booking.managedBy === "host" && booking.hostName ? `Hosted by ${booking.hostName}. ` : "Managed by the Apartae team. "}
          Quote reference {booking.reference} when you get in touch.
        </p>
        <p className="mt-3 inline-flex items-center gap-2 text-[0.95rem]"><Mail className="size-4 text-mute" /> {SUPPORT_EMAIL}</p>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={`/guest/support?booking=${booking.id}`} className="rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-black">Contact support</Link>
        {findAnother ? (
          <Link href="/search" className="rounded-full border border-line px-6 py-3 font-medium transition-colors hover:bg-sand">Find another stay</Link>
        ) : (
          <Link href={`/properties/${booking.propertySlug}`} className="rounded-full border border-line px-6 py-3 font-medium transition-colors hover:bg-sand">View property</Link>
        )}
      </div>
    </div>
  );
}
