// src/components/guest/BookingCard.js
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PropertyImage from "@/components/ui/PropertyImage";
import BookingStatusBadge from "./BookingStatusBadge";
import { stays } from "@/lib/data/stays";
import { formatDate } from "@/lib/bookings/format";
import { formatNaira } from "@/lib/utils/format";

export default function BookingCard({ booking }) {
  // Photo and tone come from the listing; swap for propertyService once listings are in Firestore.
  const stay = stays.find((s) => s.slug === booking.propertySlug);
  return (
    <article className="relative overflow-hidden rounded-2xl border border-line bg-white transition-colors hover:border-sand-deep sm:grid sm:grid-cols-[220px_1fr]">
      <PropertyImage src={stay?.cover} alt="" tone={stay?.tone ?? 0} sizes="220px" className="aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-[190px]" />
      <div className="flex flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm text-mute">{booking.reference}</p>
          <BookingStatusBadge status={booking.status} />
        </div>
        <h3 className="mt-2 font-semibold leading-snug">{booking.propertyTitle}</h3>
        <p className="text-[0.95rem] text-mute">{booking.propertyArea}</p>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[0.95rem]">
          <div><dt className="text-mute">Check in</dt><dd className="font-medium">{formatDate(booking.checkIn)}</dd></div>
          <div><dt className="text-mute">Check out</dt><dd className="font-medium">{formatDate(booking.checkOut)}</dd></div>
          <div><dt className="text-mute">Guests</dt><dd className="font-medium">{booking.guests}</dd></div>
          <div><dt className="text-mute">Total</dt><dd className="font-semibold">{formatNaira(booking.total)}</dd></div>
        </dl>
        <Link href={`/guest/bookings/${booking.id}`} className="mt-4 inline-flex items-center gap-1.5 self-start font-medium after:absolute after:inset-0">
          View details <ArrowRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}
