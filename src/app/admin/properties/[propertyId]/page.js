// src/app/admin/properties/[propertyId]/page.js
import { Suspense } from "react";
import { notFound } from "next/navigation";
import PropertyDetailView from "@/components/admin/PropertyDetailView";
import PageSkeleton from "@/components/guest/PageSkeleton";
import { requireAdmin } from "@/lib/admin/access";
import { isDocId } from "@/lib/auth/api";
import { adminPropertyService } from "@/services/adminProperty.service";

export const metadata = { title: "Property" };

export default function AdminPropertyPage({ params }) {
  return <Suspense fallback={<PageSkeleton />}><Content params={params} /></Suspense>;
}

async function Content({ params }) {
  const { propertyId } = await params;
  await requireAdmin(`/admin/properties/${propertyId}`);
  if (!isDocId(propertyId)) notFound();
  const data = await adminPropertyService.get(propertyId);
  if (!data) notFound();
  return <PropertyDetailView {...data} />;
}