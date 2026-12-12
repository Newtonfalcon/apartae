// src/app/admin/host-applications/[applicationId]/page.js
import { Suspense } from "react";
import { notFound } from "next/navigation";
import ApplicationDetailView from "@/components/admin/ApplicationDetailView";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireAdmin } from "@/lib/admin/access";
import { isDocId } from "@/lib/auth/api";
import { adminApplicationService } from "@/services/adminApplication.service";

export const metadata = { title: "Host application" };

export default function AdminApplicationPage({ params }) {
  return <Suspense fallback={<PageSkeleton />}><Content params={params} /></Suspense>;
}

async function Content({ params }) {
  const { applicationId } = await params;
  await requireAdmin(`/admin/host-applications/${applicationId}`);
  if (!isDocId(applicationId)) notFound();
  const data = await adminApplicationService.get(applicationId);
  if (!data) notFound();
  return <ApplicationDetailView {...data} />;
}