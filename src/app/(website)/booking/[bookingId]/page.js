// src/app/(website)/booking/[bookingId]/page.js
import { Suspense } from "react";
import { notFound } from "next/navigation";
import BookingDetailView from "@/components/guest/BookingDetailView";
import { isDocId } from "@/lib/auth/api";
import { requireUser } from "@/lib/auth/session";
import { bookingService } from "@/services/booking.service";

export const metadata = { title: "Your booking" };

export default function BookingPage({ params, searchParams }) {
  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <Suspense fallback={<div className="h-10 w-1/2 animate-pulse rounded-xl bg-sand" aria-busy="true" />}><Content params={params} searchParams={searchParams} /></Suspense>
    </main>
  );
}

async function Content({ params, searchParams }) {
  const { bookingId } = await params;
  const { payment } = await searchParams;
  const user = await requireUser({ next: `/booking/${bookingId}` });
  if (!isDocId(bookingId)) notFound();
  const booking = await bookingService.getForGuest(user.uid, bookingId); // null if missing or another guest's
  if (!booking) notFound();
  return <BookingDetailView booking={booking} payment={typeof payment === "string" ? payment : null} />;
}