// src/app/host/bookings/[bookingId]/page.js
import { Suspense } from "react";
import { notFound } from "next/navigation";
import PageSkeleton from "@/components/guest/PageSkeleton";
import HostBookingDetailView from "@/components/host/HostBookingDetailView";
import { isDocId } from "@/lib/auth/api";
import { todayInLagos } from "@/lib/bookings/format";
import { requireHost } from "@/lib/host/access";
import { hostBookingService } from "@/services/hostBooking.service";

export const metadata = { title: "Booking details" };

export default function HostBookingPage({ params }) {
  return <Suspense fallback={<PageSkeleton />}><Content params={params} /></Suspense>;
}

async function Content({ params }) {
  const { bookingId } = await params;
  const user = await requireHost(`/host/bookings/${bookingId}`);
  if (!isDocId(bookingId)) notFound();
  const booking = await hostBookingService.getForHost(user.uid, bookingId); // null if missing or not theirs
  if (!booking) notFound();
  return <HostBookingDetailView booking={booking} canRespond={booking.checkIn >= todayInLagos()} />;
}