// src/app/host/calendar/page.js
import { Suspense } from "react";
import EmptyState from "@/components/guest/EmptyState";
import PageSkeleton from "@/components/guest/PageSkeleton";
import CalendarView from "@/components/host/CalendarView";
import { todayInLagos } from "@/lib/bookings/format";
import { requireHost } from "@/lib/host/access";
import { overlapsMonth, parseMonth } from "@/lib/host/calendar";
import { hostBookingService } from "@/services/hostBooking.service";
import { propertyService } from "@/services/property.service";

export const metadata = { title: "Calendar" };

export default function CalendarPage({ searchParams }) {
  return <Suspense fallback={<PageSkeleton />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }) {
  const { month: monthParam, property: propertyParam } = await searchParams;
  const user = await requireHost("/host/calendar");
  const [all, bookings] = await Promise.all([propertyService.listForHost(user.uid), hostBookingService.listForHost(user.uid)]);
  const properties = all.filter((p) => p.status !== "draft");
  if (properties.length === 0) {
    return <EmptyState title="No calendars yet" text="Your calendar appears once you have a listing that has been submitted for review." href="/host/properties" cta="View my properties" />;
  }

  const today = todayInLagos();
  const month = parseMonth(typeof monthParam === "string" ? monthParam : "", today);
  const selected = properties.find((p) => p.id === propertyParam) ?? properties[0];
  const mine = bookings.filter((b) => (b.propertyId === selected.id || b.propertySlug === selected.slug) && overlapsMonth(b, month));
  return <CalendarView month={month} properties={properties} selectedId={selected.id} bookings={mine} unavailable={selected.unavailableRanges} today={today} />;
}