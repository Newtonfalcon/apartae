// src/app/admin/featured/page.js
import { Suspense } from "react";
import FeaturedManager from "@/components/admin/FeaturedManager";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireAdmin } from "@/lib/admin/access";
import { todayInLagos } from "@/lib/bookings/format";
import { adminFeaturedService } from "@/services/adminFeatured.service";

export const metadata = { title: "Featured listings" };

export default function AdminFeaturedPage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await requireAdmin("/admin/featured");
  const { current, candidates, settings } = await adminFeaturedService.overview();
  const start = todayInLagos();
  const end = new Date(Date.parse(start) + settings.featuredDefaultDays * 86_400_000).toISOString().slice(0, 10);
  return <FeaturedManager current={current} candidates={candidates} settings={settings} defaults={{ startsAt: start, endsAt: end }} />;
}