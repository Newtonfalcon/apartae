// src/app/host/properties/page.js
import { Suspense } from "react";
import PageSkeleton from "@/components/guest/PageSkeleton";
import PropertiesList from "@/components/host/PropertiesList";
import { requireHost } from "@/lib/host/access";
import { propertyService } from "@/services/property.service";

export const metadata = { title: "My properties" };

export default function PropertiesPage({ searchParams }) {
  return <Suspense fallback={<PageSkeleton />}><Content searchParams={searchParams} /></Suspense>;
}

async function Content({ searchParams }) {
  const { status, submitted } = await searchParams;
  const user = await requireHost("/host/properties");
  const properties = await propertyService.listForHost(user.uid);
  return <PropertiesList properties={properties} status={typeof status === "string" ? status : "all"} submitted={submitted === "1"} />;
}