// src/app/guest/bookings/[bookingId]/page.js
import { Suspense } from "react";
import { notFound } from "next/navigation";
import BookingDetailView from "@/components/guest/BookingDetailView";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireRole } from "@/lib/auth/session";
import { bookingService } from "@/services/booking.service";

export const metadata = { title: "Booking details" };

export default function BookingDetailPage({ params }) {
  return <Suspense fallback={<PageSkeleton />}><Content params={params} /></Suspense>;
}

async function Content({ params }) {
  const { bookingId } = await params;
  const user = await requireRole(["guest"], { next: `/guest/bookings/${bookingId}`, verified: false });
  if (!/^[A-Za-z0-9]{10,40}$/.test(bookingId)) notFound();
  const booking = await bookingService.getForGuest(user.uid, bookingId); // null if missing or not theirs
  if (!booking) notFound();
  return <BookingDetailView booking={booking} />;
}