// src/app/host/properties/new/page.js
import { Suspense } from "react";
import PageSkeleton from "@/components/guest/PageSkeleton";
import PropertyWizard from "@/components/host/PropertyWizard";
import { requireHost } from "@/lib/host/access";
import { isImageKitConfigured } from "@/lib/imagekit/server";

export const metadata = { title: "Add property" };

export default function NewPropertyPage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  await requireHost("/host/properties/new");
  return <PropertyWizard imagesConfigured={isImageKitConfigured()} />;
}