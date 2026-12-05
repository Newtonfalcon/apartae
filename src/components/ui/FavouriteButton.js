"use client";

import { useState } from "react";
import { Heart } from "lucide-react";

export default function FavouriteButton({ title }) {
  const [saved, setSaved] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from saved` : `Save ${title}`}
      onClick={() => setSaved((v) => !v)}
      className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-paper/90 text-ink transition-colors hover:bg-paper"
    >
      <Heart className={`size-5 ${saved ? "fill-ink" : ""}`} />
    </button>
  );
}
