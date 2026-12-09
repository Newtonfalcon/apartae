// src/app/(website)/properties/[slug]/page.js
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import PublicListingView from "@/components/host/PublicListingView";
import { stays } from "@/lib/data/stays";
import { propertyService } from "@/services/property.service";

export function generateStaticParams() {
  return stays.map((s) => ({ slug: s.slug }));
}

export default function PropertyPage({ params }) {
  return (
    <Suspense fallback={<main className="mx-auto max-w-7xl px-5 py-16 sm:px-8"><div className="h-10 w-1/2 animate-pulse rounded-xl bg-sand" aria-busy="true" /></main>}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }) {
  const { slug } = await params;
  const sample = stays.find((s) => s.slug === slug);
  if (sample) {
    return (
      <main className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <h1 className="display text-4xl">{sample.title}</h1>
        <p className="mt-3 text-mute">{sample.type} in {sample.area}</p>
      </main>
    );
  }
  // Host listings come from Firestore and change after approval or edits, so this must render per request.
  // Without connection() Next would treat the lookup as static and cache the first result for this slug.
  await connection();
  // Only PUBLISHED listings are ever returned. Drafts, in-review, rejected and suspended show not-found.
  const listing = await propertyService.getPublishedBySlug(slug);
  if (!listing) notFound();
  return <PublicListingView listing={listing} />;
}