// src/app/admin/reviews/page.js
import { Suspense } from "react";
import FilterChips from "@/components/admin/FilterChips";
import ReviewsList from "@/components/admin/ReviewsList";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireAdmin } from "@/lib/admin/access";
import { REVIEW_STATUS } from "@/lib/admin/constants";
import { adminReviewService } from "@/services/adminReview.service";

export const metadata = { title: "Reviews" };

export default function AdminReviewsPage({ searchParams }) {
  return <Suspense fallback={<PageSkeleton />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }) {
  const { status } = await searchParams;
  await requireAdmin("/admin/reviews");
  const active = Object.keys(REVIEW_STATUS).includes(status) ? status : undefined;
  const reviews = await adminReviewService.list({ status: active });
  return (
    <div className="space-y-6">
      <FilterChips basePath="/admin/reviews" active={active} label="Filter reviews by status" options={Object.entries(REVIEW_STATUS).map(([key, v]) => ({ key, label: v.label }))} />
      <ReviewsList reviews={reviews} filtered={Boolean(active)} />
    </div>
  );
}