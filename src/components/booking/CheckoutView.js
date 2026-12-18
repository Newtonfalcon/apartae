// src/components/booking/CheckoutView.js
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PriceBreakdown from "@/components/guest/PriceBreakdown";
import PropertyImage from "@/components/ui/PropertyImage";
import HoldCountdown from "./HoldCountdown";
import CancelBookingButton from "./CancelBookingButton";
import PayButton from "./PayButton";
import { formatDate, formatStamp } from "@/lib/bookings/format";
import { SUPPORT_EMAIL } from "@/lib/guest/contact";

// Checkout: the summary and the hold are real. Paying hands off to Flutterwave; nothing here marks anything as paid.
// A booking is confirmed only when the server has verified the payment with Flutterwave.
export default function CheckoutView({ booking, paymentsEnabled }) {
  return (
    <div>
      <Link href={`/booking/${booking.id}`} className="inline-flex items-center gap-2 text-[0.95rem] text-mute transition-colors hover:text-ink"><ArrowLeft className="size-4" /> Booking details</Link>
      <h1 className="display mt-5 text-[clamp(1.9rem,3.4vw,2.6rem)]">Complete your booking</h1>
      <p className="mt-2 text-mute">Reference {booking.reference}</p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-2xl border border-line bg-white sm:grid sm:grid-cols-[200px_1fr]">
            <PropertyImage src={booking.propertyCover} alt={booking.propertyTitle} tone={1} sizes="200px" className="aspect-[16/10] sm:aspect-auto sm:h-full" />
            <div className="p-5">
              <h2 className="font-semibold">{booking.propertyTitle}</h2>
              <p className="text-[0.95rem] text-mute">{booking.propertyArea}</p>
              <p className="mt-3 text-[0.95rem]">{formatDate(booking.checkIn)} to {formatDate(booking.checkOut)}</p>
              <p className="text-[0.95rem] text-mute">{booking.nights} {booking.nights === 1 ? "night" : "nights"}, {booking.guests} {booking.guests === 1 ? "guest" : "guests"}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-sand p-5">
            <p className="font-semibold">Your dates are held for <HoldCountdown expiresAt={booking.expiresAt} /></p>
            <p className="mt-1 text-[0.95rem] text-mute">The host accepted your request. If payment is not completed before {formatStamp(booking.expiresAt)}, the hold is released and the dates become available to others.</p>
          </div>
        </div>

        <aside className="h-fit space-y-4">
          <PriceBreakdown booking={booking} />
          <div className="rounded-2xl border border-line bg-white p-5">
            <PayButton bookingId={booking.id} enabled={paymentsEnabled} />
            <p className="mt-3 text-[0.95rem] text-mute">
              {paymentsEnabled
                ? "You will be taken to Flutterwave to pay by card, bank transfer or USSD. Your booking is confirmed only after Flutterwave confirms the payment."
                : <>Online payment is not switched on yet. Email <a href={`mailto:${SUPPORT_EMAIL}`} className="font-medium text-ink underline underline-offset-4">{SUPPORT_EMAIL}</a> with your reference to arrange payment before the hold ends.</>}
            </p>
          </div>
          <CancelBookingButton bookingId={booking.id} status={booking.status} />
        </aside>
      </div>
    </div>
  );
}