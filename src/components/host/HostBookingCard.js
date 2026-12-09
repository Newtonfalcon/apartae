// src/components/host/HostBookingCard.js
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import BookingStatusBadge from "@/components/guest/BookingStatusBadge";
import { formatDate, formatDay } from "@/lib/bookings/format";
import { formatNaira } from "@/lib/utils/format";

export default function HostBookingCard({ booking }) {
  return (
    <article className="relative rounded-2xl border border-line bg-white p-5 transition-colors hover:border-sand-deep">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-mute">{booking.reference}. Requested {formatDay(booking.createdAt)}</p>
        <BookingStatusBadge status={booking.status} />
      </div>
      <h3 className="mt-2 font-semibold leading-snug">{booking.propertyTitle}</h3>
      <p className="text-[0.95rem] text-mute">{booking.guestName}. {booking.guests} {booking.guests === 1 ? "guest" : "guests"}</p>
      <dl className="mt-3 grid grid-cols-3 gap-x-4 text-[0.95rem]">
        <div><dt className="text-mute">Check in</dt><dd className="font-medium">{formatDate(booking.checkIn)}</dd></div>
        <div><dt className="text-mute">Check out</dt><dd className="font-medium">{formatDate(booking.checkOut)}</dd></div>
        <div><dt className="text-mute">Amount</dt><dd className="font-semibold">{formatNaira(booking.total)}</dd></div>
      </dl>
      <Link href={`/host/bookings/${booking.id}`} className="mt-4 inline-flex items-center gap-1.5 font-medium after:absolute after:inset-0">
        View details <ArrowRight className="size-4" />
      </Link>
    </article>
  );
}
