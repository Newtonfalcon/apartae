// src/components/host/ListingReview.js
import { Pencil } from "lucide-react";
import PropertyImage from "@/components/ui/PropertyImage";
import { AMENITY_LABEL, PROPERTY_TYPE_LABEL } from "@/lib/host/constants";
import { formatNaira } from "@/lib/utils/format";

const edit = "inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm font-medium transition-colors hover:bg-sand";

function Section({ title, stepIndex, onEdit, children }) {
  return (
    <section className="border-t border-line py-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">{title}</h3>
        <button type="button" onClick={() => onEdit(stepIndex)} className={edit}><Pencil className="size-3.5" /> Edit</button>
      </div>
      <div className="mt-2 text-[0.95rem] text-mute">{children}</div>
    </section>
  );
}

export default function ListingReview({ values: v, images, problems, onEdit }) {
  const location = [v.area, v.city, v.state].filter(Boolean).join(", ");
  const facts = [v.bedrooms === "" ? null : `${v.bedrooms} ${Number(v.bedrooms) === 1 ? "bedroom" : "bedrooms"}`, v.bathrooms === "" ? null : `${v.bathrooms} bath`, v.maxGuests === "" ? null : `sleeps ${v.maxGuests}`].filter(Boolean).join(", ");
  const fix = { basic: 0, location: 1, details: 2, photos: 3, pricing: 4, rules: 5 };
  const names = { basic: "Basics", location: "Location", details: "Details", photos: "Photos", pricing: "Pricing", rules: "Rules" };
  const entries = Object.entries(problems);

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-line bg-white sm:grid sm:grid-cols-[240px_1fr]">
        <PropertyImage src={images[0]?.url} alt="" tone={1} sizes="240px" className="aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-[180px]" />
        <div className="p-5">
          <p className="text-sm text-mute">Listing preview</p>
          <h3 className="mt-1 text-lg font-semibold leading-snug">{v.title || "Untitled listing"}</h3>
          <p className="text-[0.95rem] text-mute">{v.propertyType ? PROPERTY_TYPE_LABEL[v.propertyType] : "Property type"}{location ? ` in ${location}` : ""}</p>
          {facts && <p className="mt-1 text-[0.95rem] text-mute">{facts}</p>}
          <p className="mt-3">{Number(v.nightlyPrice) > 0 ? <><span className="font-semibold">{formatNaira(Number(v.nightlyPrice))}</span> <span className="text-mute">per night</span></> : <span className="text-mute">Price not set</span>}</p>
        </div>
      </div>

      {entries.length > 0 ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800">
          <p className="font-semibold">Finish these before submitting</p>
          <ul className="mt-2 space-y-2 text-[0.95rem]">
            {entries.map(([key, messages]) => (
              <li key={key}>
                <button type="button" onClick={() => onEdit(fix[key])} className="font-medium underline underline-offset-4">{names[key]}</button>: {messages.join(" ")}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p role="status" className="rounded-2xl bg-forest/5 p-5 text-forest">Everything is complete. Review the details below, then submit.</p>
      )}

      <div className="border-b border-line">
        <Section title="Basics" stepIndex={0} onEdit={onEdit}>
          <p className="font-medium text-ink">{v.title}</p>
          <p className="mt-1 whitespace-pre-line">{v.description}</p>
        </Section>
        <Section title="Location" stepIndex={1} onEdit={onEdit}>
          <p>{v.address}</p><p>{location}</p>
          {v.latitude !== "" && <p>Coordinates: {v.latitude}, {v.longitude}</p>}
        </Section>
        <Section title="Details" stepIndex={2} onEdit={onEdit}>
          <p>{facts}</p>
          <p className="mt-1">{v.amenities.length ? v.amenities.map((a) => AMENITY_LABEL[a]).join(", ") : "No amenities selected."}</p>
        </Section>
        <Section title="Photos" stepIndex={3} onEdit={onEdit}>
          <p>{images.length} {images.length === 1 ? "photo" : "photos"}. The first is your cover.</p>
        </Section>
        <Section title="Pricing" stepIndex={4} onEdit={onEdit}>
          <p>Nightly: {v.nightlyPrice !== "" ? formatNaira(Number(v.nightlyPrice)) : "not set"}. Cleaning fee: {formatNaira(Number(v.cleaningFee) || 0)}. Minimum stay: {v.minNights || 1} {Number(v.minNights) === 1 ? "night" : "nights"}.</p>
        </Section>
        <Section title="Rules" stepIndex={5} onEdit={onEdit}>
          <p>Check-in: {v.checkIn}</p><p>Check-out: {v.checkOut}</p>
          <p className="mt-1 whitespace-pre-line">House rules: {v.houseRules}</p>
          <p className="mt-1 whitespace-pre-line">Cancellation: {v.cancellationPolicy}</p>
        </Section>
      </div>
    </div>
  );
}
