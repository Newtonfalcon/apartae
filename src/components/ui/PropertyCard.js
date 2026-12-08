// src/components/ui/PropertyCard.js
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import PropertyImage from "./PropertyImage";
import FavouriteButton from "./FavouriteButton";
import { formatNaira } from "@/lib/utils/format";

export default function PropertyCard({ stay }) {
  const beds = `${stay.bedrooms} ${stay.bedrooms === 1 ? "bedroom" : "bedrooms"}`;
  return (
    <article className="relative">
      <Link href={`/properties/${stay.slug}`} className="block rounded-2xl">
        <div className="relative">
          <PropertyImage
            src={stay.cover}
            alt={`${stay.title} in ${stay.area}`}
            tone={stay.tone}
            sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"
            className="aspect-[5/4] rounded-2xl"
          />
          {stay.verified && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-paper/95 px-3 py-1 text-xs font-semibold text-forest">
              <BadgeCheck className="size-4" /> Verified
            </span>
          )}
        </div>
        <div className="mt-4">
          <h3 className="font-semibold leading-snug">{stay.title}</h3>
          <p className="mt-0.5 text-[0.95rem] text-mute">{stay.type} in {stay.area}</p>
          <p className="text-[0.95rem] text-mute">{beds}, sleeps {stay.guests}</p>
          <p className="mt-2"><span className="font-semibold">{formatNaira(stay.price)}</span> <span className="text-mute">per night</span></p>
        </div>
      </Link>
      <FavouriteButton slug={stay.slug} title={stay.title} />
    </article>
  );
}