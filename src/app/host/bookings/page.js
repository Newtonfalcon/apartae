// src/app/host/bookings/page.js
import { Suspense } from "react";
import PageSkeleton from "@/components/guest/PageSkeleton";
import HostBookingsList from "@/components/host/HostBookingsList";
import { requireHost } from "@/lib/host/access";
import { hostBookingService } from "@/services/hostBooking.service";

export const metadata = { title: "Booking requests" };

export default function HostBookingsPage({ searchParams }) {
  return <Suspense fallback={<PageSkeleton />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }) {
  const { status } = await searchParams;
  const user = await requireHost("/host/bookings");
  const bookings = await hostBookingService.listForHost(user.uid);
  return <HostBookingsList bookings={bookings} status={typeof status === "string" ? status : "all"} />;
}