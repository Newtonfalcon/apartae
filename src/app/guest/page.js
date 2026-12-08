// src/app/guest/page.js
import { Suspense } from "react";
import OverviewView from "@/components/guest/OverviewView";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireRole } from "@/lib/auth/session";
import { todayInLagos } from "@/lib/bookings/format";
import { guestService } from "@/services/guest.service";

export const metadata = { title: "Overview" };

export default function OverviewPage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  const user = await requireRole(["guest"], { next: "/guest", verified: false });
  const { bookings, savedCount } = await guestService.getOverview(user.uid); // this guest's records only
  return <OverviewView user={user} bookings={bookings} savedCount={savedCount} today={todayInLagos()} />;
}
