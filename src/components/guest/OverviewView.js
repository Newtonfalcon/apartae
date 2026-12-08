// src/components/guest/OverviewView.js
import Link from "next/link";
import BookingCard from "./BookingCard";
import EmptyState from "./EmptyState";
import GuestStatCard from "./GuestStatCard";
import PropertyImage from "@/components/ui/PropertyImage";
import { nextUpcoming } from "@/lib/bookings/format";

export default function OverviewView({ user, bookings, savedCount, today }) {
  const firstName = user.fullName.trim().split(/\s+/)[0];
  const upcoming = nextUpcoming(bookings, today);
  const pending = bookings.filter((b) => b.status === "pending").length;
  const recent = bookings.filter((b) => b.id !== upcoming?.id).slice(0, 3);

  return (
    <div className="space-y-12">
      <section>
        <h2 className="display text-[clamp(1.9rem,3.4vw,2.6rem)]">Welcome back, {firstName}</h2>
        <p className="mt-2 max-w-xl text-mute">Your stays, requests and saved places across Lagos, all in one place.</p>
        {!user.emailVerified && (
          <p className="mt-6 max-w-xl rounded-2xl bg-sand p-5">
            Your email is not verified yet. <Link href="/verify-email" className="font-medium underline underline-offset-4">Verify it</Link> to unlock every account feature.
          </p>
        )}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <GuestStatCard label="Total bookings" value={bookings.length} href="/guest/bookings" />
          <GuestStatCard label="Pending requests" value={pending} href="/guest/bookings?status=pending" />
          <GuestStatCard label="Saved properties" value={savedCount} href="/guest/wishlist" />
        </div>
      </section>

      <section>
        <h2 className="heading text-[1.35rem]">Your next stay</h2>
        <div className="mt-4">
          {upcoming ? (
            <BookingCard booking={upcoming} />
          ) : (
            <EmptyState title="No upcoming stays" text="Once a request is accepted, your stay will appear here." cta={null} />
          )}
        </div>
      </section>

      <section className="grid overflow-hidden rounded-3xl bg-ink text-paper lg:grid-cols-2">
        <div className="p-8 sm:p-10">
          <h2 className="heading text-[clamp(1.5rem,2.6vw,2rem)]">Find your next stay</h2>
          <p className="mt-3 max-w-md text-paper/70">Browse reviewed apartments across Lekki, Victoria Island, Ikoyi and more, then send a booking request.</p>
          <Link href="/search" className="mt-6 inline-block rounded-full bg-paper px-6 py-3 font-medium text-ink transition-colors hover:bg-white">Explore stays</Link>
        </div>
        <PropertyImage tone={3} sizes="50vw" className="hidden min-h-[200px] lg:block" />
      </section>

      {recent.length > 0 && (
        <section>
          <div className="flex items-end justify-between gap-4">
            <h2 className="heading text-[1.35rem]">Recent activity</h2>
            <Link href="/guest/bookings" className="font-medium underline underline-offset-4">View all bookings</Link>
          </div>
          <div className="mt-4 space-y-4">{recent.map((b) => <BookingCard key={b.id} booking={b} />)}</div>
        </section>
      )}
    </div>
  );
}
