// src/components/host/HostPropertyCard.js
import Link from "next/link";
import { Eye, Pencil } from "lucide-react";
import PropertyImage from "@/components/ui/PropertyImage";
import PropertyStatusBadge from "./PropertyStatusBadge";
import { PROPERTY_STATUS, PROPERTY_TYPE_LABEL } from "@/lib/host/constants";
import { formatDay } from "@/lib/bookings/format";
import { formatNaira } from "@/lib/utils/format";

const action = "inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-[0.95rem] font-medium transition-colors hover:bg-sand";

export default function HostPropertyCard({ property }) {
  const meta = PROPERTY_STATUS[property.status];
  const live = property.status === "published";
  const location = [property.area, property.city].filter(Boolean).join(", ");
  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-white sm:grid sm:grid-cols-[220px_1fr]">
      <PropertyImage src={property.images[0]?.url} alt={property.title} tone={property.id.charCodeAt(0) % 4} sizes="220px" className="aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-[190px]" />
      <div className="flex flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <PropertyStatusBadge status={property.status} />
          <p className="text-sm text-mute">Approval: {meta.approval}</p>
        </div>
        <h3 className="mt-3 font-semibold leading-snug">{property.title || "Untitled listing"}</h3>
        <p className="text-[0.95rem] text-mute">{location || "Location not set yet"}{property.propertyType ? `. ${PROPERTY_TYPE_LABEL[property.propertyType]}` : ""}</p>
        <p className="mt-2">
          {property.nightlyPrice ? <><span className="font-semibold">{formatNaira(property.nightlyPrice)}</span> <span className="text-mute">per night</span></> : <span className="text-mute">Price not set yet</span>}
        </p>
        <p className="mt-1 text-sm text-mute">Created {formatDay(property.createdAt)}</p>
        {property.status === "rejected" && property.rejectionReason && <p className="mt-2 text-sm text-red-800">Reviewer note: {property.rejectionReason}</p>}
        <div className="mt-4 flex flex-wrap gap-3">
          {!["suspended", "archived"].includes(property.status) && (
            <Link href={`/host/properties/${property.id}/edit`} className={action}><Pencil className="size-4" /> {property.status === "draft" ? "Continue editing" : "Edit"}</Link>
          )}
          {live ? (
            <Link href={`/properties/${property.slug}`} className={action}><Eye className="size-4" /> View listing</Link>
          ) : (
            <span className="inline-flex items-center gap-2 px-2 py-2.5 text-[0.95rem] text-mute"><Eye className="size-4" /> Not live yet</span>
          )}
        </div>
      </div>
    </article>
  );
}