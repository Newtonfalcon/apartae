// src/lib/properties/stay.js
// Maps a published host listing to the "stay" shape the public PropertyCard already renders.
import { PROPERTY_TYPE_LABEL } from "@/lib/host/constants";

export const listingToStay = (l) => ({
  slug: l.slug,
  title: l.title,
  type: PROPERTY_TYPE_LABEL[l.propertyType] ?? "Apartment",
  area: l.area,
  bedrooms: l.bedrooms,
  bathrooms: l.bathrooms,
  guests: l.maxGuests,
  price: l.nightlyPrice,
  verified: true, // only reviewed, published listings are ever mapped
  cover: l.images?.[0]?.url ?? null,
  tone: l.slug.charCodeAt(0) % 4,
});