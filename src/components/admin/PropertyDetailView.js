// src/components/admin/PropertyDetailView.js
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PropertyImage from "@/components/ui/PropertyImage";
import PropertyStatusBadge from "@/components/host/PropertyStatusBadge";
import AdminActions from "./AdminActions";
import AuditHistory from "./AuditHistory";
import DefList from "./DefList";
import { PROPERTY_ACTIONS } from "@/lib/admin/constants";
import { AMENITY_LABEL, PROPERTY_TYPE_LABEL } from "@/lib/host/constants";
import { formatDay, formatStamp } from "@/lib/bookings/format";
import { formatNaira } from "@/lib/utils/format";

const VARIANT = { approve: "primary", restore: "primary", reject: "danger", suspend: "danger", archive: "danger", request_corrections: "secondary" };
const HELP = {
  approve: "The listing goes live on the public site. We check it is complete, has photographs and a price, and that the host account is active.",
  reject: "The listing goes back to the host. The reason is shown to them.",
  request_corrections: "The listing goes back to the host to fix. The reason is shown to them.",
  suspend: "The listing is removed from the public site, and from featured listings, until it is restored.",
  restore: "Suspended listings go live again. Archived listings return to the host as drafts.",
  archive: "The listing is removed from public discovery and kept for the record. Nothing is deleted.",
};

export default function PropertyDetailView({ property: p, host, audit }) {
  const actions = Object.entries(PROPERTY_ACTIONS)
    .filter(([, r]) => r.from.includes(p.status))
    .map(([key, r]) => ({ key, label: r.label, body: { action: key }, variant: VARIANT[key], reason: r.reason ? true : undefined, help: HELP[key] }));
  return (
    <div className="space-y-12">
      <div>
        <Link href="/admin/properties" className="inline-flex items-center gap-2 text-[0.95rem] text-mute transition-colors hover:text-ink"><ArrowLeft className="size-4" /> All properties</Link>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <h2 className="display text-[clamp(1.7rem,3vw,2.3rem)]">{p.title || "Untitled listing"}</h2>
          <PropertyStatusBadge status={p.status} />
          {p.featured && <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold">Featured</span>}
        </div>
        <p className="mt-2 text-mute">{[p.area, p.city].filter(Boolean).join(", ")}. Submitted {p.submittedAt ? formatStamp(p.submittedAt) : "not yet"}</p>
      </div>

      {p.rejectionReason && <p className="max-w-2xl rounded-2xl bg-sand p-5">Last reviewer note: {p.rejectionReason}</p>}
      {actions.length > 0 ? <AdminActions endpoint={`/api/admin/properties/${p.id}`} method="PATCH" actions={actions} /> : <p className="text-mute">No actions are available for this status.</p>}
      {p.status === "published" && <p className="text-[0.95rem] text-mute">Manage featuring on the <Link href="/admin/featured" className="font-medium text-ink underline underline-offset-4">Featured listings</Link> page.</p>}

      <section>
        <h3 className="heading text-[1.35rem]">Photographs ({p.images.length})</h3>
        {p.images.length === 0 ? <p className="mt-3 text-mute">No photographs uploaded.</p> : (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {p.images.map((img, i) => <li key={img.id}><PropertyImage src={img.url} alt={`Photo ${i + 1}${i === 0 ? " (cover)" : ""}`} sizes="25vw" className="aspect-[4/3] rounded-xl" /></li>)}
          </ul>
        )}
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-5">
          <h3 className="mb-4 font-semibold">Listing</h3>
          <DefList columns="grid-cols-2" items={[["Type", PROPERTY_TYPE_LABEL[p.propertyType]], ["Bedrooms", p.bedrooms], ["Bathrooms", p.bathrooms], ["Guests", p.maxGuests], ["Nightly price", p.nightlyPrice ? formatNaira(p.nightlyPrice) : null], ["Cleaning fee", formatNaira(p.cleaningFee ?? 0)], ["Minimum stay", `${p.minNights} night${p.minNights === 1 ? "" : "s"}`], ["Created", formatDay(p.createdAt)]]} />
          <p className="mt-5 text-sm text-mute">Location</p>
          <p className="font-medium">{[p.address, p.area, p.city, p.state].filter(Boolean).join(", ") || "Not set"}</p>
          {p.latitude !== null && <p className="text-sm text-mute">Coordinates: {p.latitude}, {p.longitude}</p>}
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <h3 className="mb-4 font-semibold">Host</h3>
          {host ? (
            <DefList columns="grid-cols-1" items={[["Name", <Link key="h" href={`/admin/users/${host.uid}`} className="underline underline-offset-4">{host.fullName}</Link>], ["Email", host.email], ["Account", `${host.role}, ${host.accountStatus}`]]} />
          ) : <p className="text-mute">Host account not found.</p>}
        </div>
      </section>

      <section>
        <h3 className="heading text-[1.35rem]">Description and rules</h3>
        <p className="mt-3 max-w-prose whitespace-pre-line text-mute">{p.description}</p>
        <p className="mt-4 text-[0.95rem]"><span className="text-mute">Amenities:</span> {p.amenities.length ? p.amenities.map((a) => AMENITY_LABEL[a]).join(", ") : "none listed"}</p>
        <p className="mt-2 text-[0.95rem]"><span className="text-mute">Check-in:</span> {p.checkIn || "not set"}. <span className="text-mute">Check-out:</span> {p.checkOut || "not set"}</p>
        <p className="mt-2 whitespace-pre-line text-[0.95rem]"><span className="text-mute">House rules:</span> {p.houseRules || "not set"}</p>
        <p className="mt-2 whitespace-pre-line text-[0.95rem]"><span className="text-mute">Cancellation:</span> {p.cancellationPolicy || "not set"}</p>
      </section>

      <section>
        <h3 className="heading text-[1.35rem]">Review history</h3>
        {p.reviewHistory.length === 0 ? <p className="mt-3 text-mute">No review decisions yet.</p> : (
          <ol className="mt-4 ml-2 border-l border-line">
            {p.reviewHistory.map((h, i) => (
              <li key={i} className="relative pb-5 pl-6 last:pb-0">
                <span className="absolute -left-[5px] top-1.5 size-2.5 rounded-full bg-ink" />
                <p className="font-medium">{PROPERTY_ACTIONS[h.action]?.label ?? h.action}: {h.from} → {h.to}</p>
                <p className="text-sm text-mute">{h.byName}. {formatStamp(h.at)}</p>
                {h.reason && <p className="mt-1 text-[0.95rem]">{h.reason}</p>}
              </li>
            ))}
          </ol>
        )}
      </section>
      <AuditHistory entries={audit} />
    </div>
  );
}
