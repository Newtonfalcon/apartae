// src/app/host/properties/[propertyId]/edit/page.js
import { Suspense } from "react";
import { notFound } from "next/navigation";
import PageSkeleton from "@/components/guest/PageSkeleton";
import PropertyWizard from "@/components/host/PropertyWizard";
import { isDocId } from "@/lib/auth/api";
import { requireHost } from "@/lib/host/access";
import { isImageKitConfigured } from "@/lib/imagekit/server";
import { propertyService } from "@/services/property.service";

export const metadata = { title: "Edit property" };

export default function EditPropertyPage({ params, searchParams }) {
  return <Suspense fallback={<PageSkeleton />}><Content params={params} searchParams={searchParams} /></Suspense>;
}

async function Content({ params, searchParams }) {
  const { propertyId } = await params;
  const { step } = await searchParams;
  const user = await requireHost(`/host/properties/${propertyId}/edit`);
  if (!isDocId(propertyId)) notFound();
  const property = await propertyService.getForHost(user.uid, propertyId); // ownership checked: null if not theirs
  if (!property) notFound();
  const initialStep = Number.parseInt(typeof step === "string" ? step : "1", 10) - 1;
  return <PropertyWizard key={property.id} initial={property} initialStep={Number.isFinite(initialStep) ? initialStep : 0} imagesConfigured={isImageKitConfigured()} />;
}