import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Search, Users } from "lucide-react";

const areas = ["Lekki", "Victoria Island", "Ikoyi", "Ikeja"];

export default function HomePage() {
  return (
    <main>
      <section className="relative flex min-h-[700px] items-end overflow-hidden bg-zinc-900 sm:min-h-[760px]">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(15,15,15,.72),rgba(15,15,15,.18)),radial-gradient(circle_at_75%_30%,#b8a486,transparent_32%),linear-gradient(145deg,#3f443e,#9b9588)]" />
        <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.12)_1px,transparent_1px)] [background-size:44px_44px]" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 sm:px-8 sm:pb-20">
          <p className="mb-5 text-sm font-medium uppercase tracking-[0.28em] text-white/75">Exceptional stays in Lagos</p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[0.98] tracking-[-0.05em] text-white sm:text-7xl">Stay beautifully,<br />wherever you are.</h1>

          <form className="mt-10 grid max-w-5xl gap-px overflow-hidden rounded-2xl bg-white/20 p-px shadow-2xl backdrop-blur-md sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_.7fr_auto]" action="/search">
            <label className="flex min-h-20 items-center gap-3 bg-white px-5">
              <MapPin className="size-5 text-zinc-500" />
              <span><span className="block text-xs font-semibold text-zinc-500">Where</span><input name="location" className="mt-1 w-full outline-none" placeholder="Search Lagos" /></span>
            </label>
            <label className="flex min-h-20 items-center gap-3 bg-white px-5"><CalendarDays className="size-5 text-zinc-500" /><span><span className="block text-xs font-semibold text-zinc-500">Check in</span><input name="checkIn" type="text" className="mt-1 w-full outline-none" placeholder="Add date" /></span></label>
            <label className="flex min-h-20 items-center gap-3 bg-white px-5"><CalendarDays className="size-5 text-zinc-500" /><span><span className="block text-xs font-semibold text-zinc-500">Check out</span><input name="checkOut" type="text" className="mt-1 w-full outline-none" placeholder="Add date" /></span></label>
            <label className="flex min-h-20 items-center gap-3 bg-white px-5"><Users className="size-5 text-zinc-500" /><span><span className="block text-xs font-semibold text-zinc-500">Guests</span><input name="guests" type="number" min="1" className="mt-1 w-full outline-none" placeholder="2" /></span></label>
            <button className="flex min-h-20 items-center justify-center gap-2 bg-zinc-950 px-7 font-medium text-white transition-colors hover:bg-zinc-800" type="submit"><Search className="size-5" /><span className="lg:hidden">Search</span></button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="mb-8 flex items-end justify-between"><div><p className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-500">Lagos collections</p><h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Featured stays</h2></div><Link href="/search" className="hidden items-center gap-2 text-sm font-medium sm:flex">Explore all <ArrowRight className="size-4" /></Link></div>
        <div className="grid gap-5 md:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <article key={item} className="group">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[linear-gradient(145deg,#d4cbbb,#7d8177)]"><div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]" /></div>
              <div className="mt-4 flex items-start justify-between"><div><h3 className="font-semibold">Curated Lagos Residence</h3><p className="mt-1 text-sm text-zinc-500">{areas[item - 1]} · 2 bedrooms</p></div><p className="text-sm font-semibold">₦— <span className="font-normal text-zinc-500">/ night</span></p></div>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-zinc-200">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-8"><p>© 2026 Apartae</p><div className="flex gap-6"><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/">Instagram</Link></div></div>
      </footer>
    </main>
  );
}
