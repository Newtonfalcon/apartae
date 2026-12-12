// src/components/ui/FeaturedStays.js
import { connection } from "next/server";
import PropertyCard from "@/components/ui/PropertyCard";
import { stays } from "@/lib/data/stays";
import { listingToStay } from "@/lib/properties/stay";
import { propertyService } from "@/services/property.service";

// Admin-featured, published listings come first. If none are featured yet, the original sample stays
// keep the homepage populated. Renders per request so featuring or unfeaturing shows up straight away.
export default async function FeaturedStays() {
  await connection();
  let featured = [];
  try {
    featured = (await propertyService.listFeatured(4)).map(listingToStay);
  } catch {
    /* Firestore unavailable: fall back to the sample stays */
  }
  const items = featured.length > 0 ? featured : stays.slice(0, 4);
  return (
    <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((s) => <PropertyCard key={s.slug} stay={s} />)}
    </div>
  );
}

export function FeaturedStaysFallback() {
  return (
    <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true" aria-label="Loading featured stays">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[5/4] rounded-2xl bg-sand" />
          <div className="mt-4 h-4 w-3/4 rounded bg-sand" />
          <div className="mt-2 h-4 w-1/2 rounded bg-sand" />
        </div>
      ))}
    </div>
  );
}