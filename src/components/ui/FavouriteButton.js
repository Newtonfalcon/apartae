// src/components/ui/FavouriteButton.js
"use client";

import { usePathname, useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useWishlist } from "@/hooks/useWishlist";

export default function FavouriteButton({ slug, title }) {
  const router = useRouter();
  const pathname = usePathname();
  const { status, user } = useAuth();
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(slug);

  function onClick() {
    if (status === "unauthenticated") return router.push(`/login?next=${encodeURIComponent(pathname)}`);
    if (status === "authenticated" && user.role === "guest") toggle(slug); // wishlists belong to guest accounts
  }

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from saved` : `Save ${title}`}
      onClick={onClick}
      className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-paper/90 text-ink transition-colors hover:bg-paper"
    >
      <Heart className={`size-5 ${saved ? "fill-ink" : ""}`} />
    </button>
  );
}
