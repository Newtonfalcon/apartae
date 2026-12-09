// src/app/host/page.js
import { Suspense } from "react";
import HostOverviewView from "@/components/host/HostOverviewView";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireHost } from "@/lib/host/access";
import { hostService } from "@/services/host.service";

export const metadata = { title: "Overview" };

export default function HostOverviewPage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  const user = await requireHost("/host");
  const { properties, bookings } = await hostService.getOverview(user.uid); // this host's records only
  return <HostOverviewView user={user} properties={properties} bookings={bookings} />;
}