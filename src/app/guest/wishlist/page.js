// src/app/guest/wishlist/page.js
import { Suspense } from "react";
import PageSkeleton from "@/components/guest/PageSkeleton";
import WishlistGrid from "@/components/guest/WishlistGrid";
import { requireRole } from "@/lib/auth/session";
import { stays } from "@/lib/data/stays";
import { listingToStay } from "@/lib/properties/stay";
import { propertyService } from "@/services/property.service";
import { wishlistService } from "@/services/wishlist.service";

export const metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  const user = await requireRole(["guest"], { next: "/guest/wishlist", verified: false });
  const ids = await wishlistService.list(user.uid);
  // Sample stays, or published host listings. Listings that are no longer published silently drop out.
  const resolved = await Promise.all(ids.map(async (id) => stays.find((s) => s.slug === id) ?? (await propertyService.getPublishedBySlug(id).then((l) => (l ? listingToStay(l) : null)))));
  const saved = resolved.filter(Boolean);
  return (
    <div>
      <p className="mb-8 max-w-xl text-mute">Stays you have saved for later. Tap the heart to remove one.</p>
      <WishlistGrid initial={saved} />
    </div>
  );
}