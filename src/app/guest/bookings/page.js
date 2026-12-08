// src/app/guest/bookings/page.js
import { Suspense } from "react";
import BookingsList from "@/components/guest/BookingsList";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireRole } from "@/lib/auth/session";
import { bookingService } from "@/services/booking.service";

export const metadata = { title: "My bookings" };

export default function BookingsPage({ searchParams }) {
  return <Suspense fallback={<PageSkeleton />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }) {
  const { status } = await searchParams;
  const user = await requireRole(["guest"], { next: "/guest/bookings", verified: false });
  const bookings = await bookingService.listForGuest(user.uid);
  return <BookingsList bookings={bookings} status={typeof status === "string" ? status : "all"} />;
}