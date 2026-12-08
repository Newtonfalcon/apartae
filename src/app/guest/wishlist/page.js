// src/app/guest/wishlist/page.js
import { Suspense } from "react";
import PageSkeleton from "@/components/guest/PageSkeleton";
import WishlistGrid from "@/components/guest/WishlistGrid";
import { requireRole } from "@/lib/auth/session";
import { stays } from "@/lib/data/stays";
import { wishlistService } from "@/services/wishlist.service";

export const metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return <Suspense fallback={<PageSkeleton />}><Content /></Suspense>;
}

async function Content() {
  const user = await requireRole(["guest"], { next: "/guest/wishlist", verified: false });
  const ids = await wishlistService.list(user.uid);
  // Resolved from the sample listings for now; swap for propertyService once listings are in Firestore.
  const saved = ids.map((id) => stays.find((s) => s.slug === id)).filter(Boolean);
  return (
    <div>
      <p className="mb-8 max-w-xl text-mute">Stays you have saved for later. Tap the heart to remove one.</p>
      <WishlistGrid initial={saved} />
    </div>
  );
}