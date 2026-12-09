// src/components/host/HostBookingDetailView.js
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import BookingStatusBadge from "@/components/guest/BookingStatusBadge";
import BookingTimeline from "@/components/guest/BookingTimeline";
import PriceBreakdown from "@/components/guest/PriceBreakdown";
import BookingResponseButtons from "./BookingResponseButtons";
import { formatDate, formatDay } from "@/lib/bookings/format";

const HOST_NEXT_STEP = {
  pending: "A guest is waiting for your answer. Accept to move the booking to payment, or decline to release the dates.",
  awaiting_payment: "You accepted this request. The booking is confirmed once the guest pays. Payments are handled by Apartae.",
  confirmed: "This stay is confirmed.",
  declined: "This request was declined.",
  expired: "This request expired before it was answered.",
  cancelled: "This booking was cancelled.",
  completed: "This stay is complete.",
};

export default function HostBookingDetailView({ booking, canRespond }) {
  const facts = [
    ["Check in", formatDate(booking.checkIn)],
    ["Check out", formatDate(booking.checkOut)],
    ["Nights", booking.nights],
    ["Guests", booking.guests],
  ];
  return (
    <div>
      <Link href="/host/bookings" className="inline-flex items-center gap-2 text-[0.95rem] text-mute transition-colors hover:text-ink"><ArrowLeft className="size-4" /> All requests</Link>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <h2 className="display text-[clamp(1.7rem,3vw,2.3rem)]">{booking.propertyTitle}</h2>
        <BookingStatusBadge status={booking.status} />
      </div>
      <p className="mt-2 text-mute">{booking.propertyArea}. Reference {booking.reference}. Requested {formatDay(booking.createdAt)}</p>

      <p className="mt-6 max-w-2xl rounded-2xl bg-sand p-5">{HOST_NEXT_STEP[booking.status]}</p>

      <dl className="mt-8 grid grid-cols-2 gap-y-6 border-t border-line pt-6 sm:grid-cols-4">
        {[["Guest", booking.guestName], ...facts].map(([label, value]) => (
          <div key={label}><dt className="text-sm text-mute">{label}</dt><dd className="mt-0.5 font-semibold">{value}</dd></div>
        ))}
      </dl>

      {booking.status === "pending" && (
        <section className="mt-8">
          {canRespond ? <BookingResponseButtons bookingId={booking.id} /> : <p className="max-w-xl rounded-2xl border border-line bg-white p-5 text-mute">These dates have already started, so this request can no longer be answered.</p>}
        </section>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <h3 className="heading text-[1.35rem]">Booking amount</h3>
          <div className="mt-4 max-w-md"><PriceBreakdown booking={booking} /></div>
          <p className="mt-3 max-w-md text-sm text-mute">Prices and payments are managed by Apartae and cannot be changed here.</p>
        </section>
        <section>
          <h3 className="heading text-[1.35rem]">Timeline</h3>
          <div className="mt-4"><BookingTimeline booking={booking} /></div>
        </section>
      </div>
    </div>
  );
}
