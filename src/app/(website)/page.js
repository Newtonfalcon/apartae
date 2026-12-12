// src/app/(website)/page.js
import { Suspense } from "react";
import Link from "next/link";
import SearchBar from "@/components/search/SearchBar";
import FeaturedStays, { FeaturedStaysFallback } from "@/components/ui/FeaturedStays";
import PropertyImage from "@/components/ui/PropertyImage";
import { areas } from "@/lib/data/stays";

const reasons = [
  ["Reviewed before it goes live", "Every listing is checked by our team before guests can see it, so the apartment you book matches what you saw."],
  ["Request to book", "Send your dates and we confirm availability with the host first. You pay only after your request is accepted."],
  ["Clear pricing", "See the nightly rate and the full breakdown in naira before you send a request. No surprises at check-in."],
  ["Help when you need it", "Our support team answers questions before, during and after your stay."],
];

export default function HomePage() {
  return (
    <main>
      <section className="mx-auto max-w-7xl px-5 pb-6 pt-10 sm:px-8 sm:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="settle lg:col-span-6">
            <h1 className="display text-[clamp(2.5rem,5.4vw,4.4rem)]">Find a place that feels like yours.</h1>
            <p className="mt-6 max-w-lg text-lg text-mute">
              Discover thoughtfully selected shortlet apartments and comfortable stays across Lagos. Your next stay starts with Apartae.
            </p>
          </div>
          <div className="settle grid h-[300px] grid-cols-5 grid-rows-2 gap-3 [animation-delay:120ms] sm:h-[420px] lg:col-span-6 lg:h-[460px]">
            <PropertyImage src="/hero/living-room.svg" alt="Bright living room with a green sofa and a view of the Lagos skyline" tone={0} priority sizes="40vw" className="col-span-3 row-span-2 rounded-2xl" />
            <PropertyImage src="/hero/bedroom.svg" alt="Calm bedroom with a wooden headboard and an arched window" tone={1} sizes="25vw" className="col-span-2 rounded-2xl" />
            <PropertyImage src="/hero/balcony.svg" alt="Balcony overlooking the lagoon and city skyline at sunset" tone={2} sizes="25vw" className="col-span-2 rounded-2xl" />
          </div>
        </div>
        <div className="settle mt-10 [animation-delay:240ms] sm:mt-12">
          <SearchBar />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 sm:pt-28">
        <div className="mb-8 flex items-end justify-between gap-6">
          <div>
            <h2 className="heading text-[clamp(1.75rem,3vw,2.5rem)]">Featured stays</h2>
            <p className="mt-2 text-mute">Reviewed by our team before they go live.</p>
          </div>
          <Link href="/search" className="hidden shrink-0 font-medium underline underline-offset-4 sm:block">View all stays</Link>
        </div>
        <Suspense fallback={<FeaturedStaysFallback />}>
          <FeaturedStays />
        </Suspense>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 sm:pt-28">
        <h2 className="heading text-[clamp(1.75rem,3vw,2.5rem)]">Explore Lagos by neighbourhood</h2>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {areas.map((a, i) => {
            const wide = i < 2 || i > 5;
            return (
              <Link key={a.slug} href={`/locations/${a.slug}`} className={`block rounded-2xl ${wide ? "md:col-span-2" : ""}`}>
                <PropertyImage tone={a.tone} sizes="(min-width:768px) 25vw, 50vw" className={`rounded-2xl ${wide ? "aspect-[16/10]" : "aspect-[4/3]"}`} />
                <p className="mt-3 font-semibold">{a.name}</p>
                <p className="text-sm text-mute">{a.count} stays</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 pt-20 sm:px-8 sm:pt-28 lg:grid-cols-12 lg:gap-16">
        <h2 className="heading text-[clamp(1.75rem,3vw,2.5rem)] lg:col-span-5">Booking a stay should feel as simple as booking a hotel.</h2>
        <dl className="lg:col-span-7">
          {reasons.map(([title, text]) => (
            <div key={title} className="grid gap-1 border-t border-line py-6 sm:grid-cols-[220px_1fr] sm:gap-8">
              <dt className="font-semibold">{title}</dt>
              <dd className="max-w-prose text-mute">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-5 sm:mt-28 sm:px-8">
        <div className="grid overflow-hidden rounded-3xl bg-ink text-paper lg:grid-cols-2">
          <div className="p-8 sm:p-14">
            <h2 className="heading text-[clamp(1.75rem,3vw,2.5rem)]">Your property deserves more visibility.</h2>
            <p className="mt-5 max-w-md text-paper/70">
              Connect your apartment with guests looking for comfortable stays across Lagos. Join Apartae and grow your accommodation business.
            </p>
            <Link href="/become-a-host" className="mt-8 inline-block rounded-full bg-paper px-6 py-3 font-medium text-ink transition-colors hover:bg-white">List your property</Link>
          </div>
          <PropertyImage tone={3} sizes="50vw" className="min-h-[220px] lg:min-h-full" />
        </div>
      </section>
    </main>
  );
}