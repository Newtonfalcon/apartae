// src/app/admin/bookings/[bookingId]/page.js
import { Suspense } from "react";
import { notFound } from "next/navigation";
import AdminBookingDetailView from "@/components/admin/AdminBookingDetailView";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireAdmin } from "@/lib/admin/access";
import { isDocId } from "@/lib/auth/api";
import { adminBookingService } from "@/services/adminBooking.service";

export const metadata = { title: "Booking" };

export default function AdminBookingPage({ params }) {
  return <Suspense fallback={<PageSkeleton />}><Content params={params} /></Suspense>;
}

async function Content({ params }) {
  const { bookingId } = await params;
  await requireAdmin(`/admin/bookings/${bookingId}`);
  if (!isDocId(bookingId)) notFound();
  const data = await adminBookingService.get(bookingId);
  if (!data) notFound();
  return <AdminBookingDetailView data={data} />;
}