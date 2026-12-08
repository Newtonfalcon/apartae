// src/components/guest/WishlistGrid.js
"use client";

import PropertyCard from "@/components/ui/PropertyCard";
import EmptyState from "./EmptyState";
import { useWishlist } from "@/hooks/useWishlist";

// `initial` is resolved on the server. Once the client list loads, removing a stay hides it immediately.
export default function WishlistGrid({ initial }) {
  const { loaded, isSaved } = useWishlist();
  const stays = loaded ? initial.filter((s) => isSaved(s.slug)) : initial;

  if (stays.length === 0) {
    return <EmptyState title="Nothing saved yet" text="Tap the heart on any stay to keep it here for later." cta="Discover properties" />;
  }
  return (
    <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
      {stays.map((s) => <PropertyCard key={s.slug} stay={s} />)}
    </div>
  );
}
