// src/components/host/PublicListingView.js
import PropertyImage from "@/components/ui/PropertyImage";
import { AMENITY_LABEL, PROPERTY_TYPE_LABEL } from "@/lib/host/constants";
import { formatNaira } from "@/lib/utils/format";

// Public view of a PUBLISHED host listing (fetched through propertyService.getPublishedBySlug).
export default function PublicListingView({ listing: p }) {
  const [cover, ...rest] = p.images;
  const facts = [`${p.bedrooms} ${p.bedrooms === 1 ? "bedroom" : "bedrooms"}`, `${p.bathrooms} ${p.bathrooms === 1 ? "bathroom" : "bathrooms"}`, `sleeps ${p.maxGuests}`].join(", ");
  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="display text-[clamp(2rem,4vw,3rem)]">{p.title}</h1>
      <p className="mt-2 text-mute">{PROPERTY_TYPE_LABEL[p.propertyType]} in {p.area}, {p.city}</p>

      <div className="mt-8 grid gap-3 lg:grid-cols-[2fr_1fr]">
        <PropertyImage src={cover?.url} alt={p.title} tone={1} priority sizes="(min-width:1024px) 66vw, 100vw" className="aspect-[16/10] rounded-2xl" />
        {rest.length > 0 && (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            {rest.slice(0, 2).map((img, i) => <PropertyImage key={img.id} src={img.url} alt={`${p.title}, photo ${i + 2}`} sizes="(min-width:1024px) 33vw, 50vw" className="aspect-[16/10] rounded-2xl" />)}
          </div>
        )}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-8">
          <p className="text-lg">{facts}</p>
          <p className="max-w-prose whitespace-pre-line text-mute">{p.description}</p>
          {p.amenities.length > 0 && (
            <section>
              <h2 className="heading text-[1.35rem]">Amenities</h2>
              <ul className="mt-3 grid gap-2 text-mute sm:grid-cols-2">{p.amenities.map((a) => <li key={a}>{AMENITY_LABEL[a]}</li>)}</ul>
            </section>
          )}
          <section>
            <h2 className="heading text-[1.35rem]">House rules</h2>
            <p className="mt-3 max-w-prose whitespace-pre-line text-mute">Check-in: {p.checkIn}{"\n"}Check-out: {p.checkOut}{"\n"}{p.houseRules}</p>
          </section>
          <section>
            <h2 className="heading text-[1.35rem]">Cancellation policy</h2>
            <p className="mt-3 max-w-prose whitespace-pre-line text-mute">{p.cancellationPolicy}</p>
          </section>
        </div>
        <aside className="h-fit rounded-2xl border border-line bg-white p-6">
          <p><span className="text-2xl font-semibold tracking-[-0.03em]">{formatNaira(p.nightlyPrice)}</span> <span className="text-mute">per night</span></p>
          {p.cleaningFee > 0 && <p className="mt-1 text-sm text-mute">Plus a {formatNaira(p.cleaningFee)} cleaning fee</p>}
          <p className="mt-1 text-sm text-mute">Minimum stay: {p.minNights} {p.minNights === 1 ? "night" : "nights"}</p>
          <p className="mt-4 rounded-xl bg-sand p-4 text-[0.95rem]">Booking requests are coming soon.</p>
        </aside>
      </div>
    </main>
  );
}
