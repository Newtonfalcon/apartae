// src/components/host/HostOverviewView.js
import Link from "next/link";
import { Plus } from "lucide-react";
import EmptyState from "@/components/guest/EmptyState";
import GuestStatCard from "@/components/guest/GuestStatCard";
import { PROPERTY_STATUS } from "@/lib/host/constants";
import { STATUS, formatDay } from "@/lib/bookings/format";

// Recent activity is derived from real documents' timestamps (it is not a separate event log).
function recentActivity(properties, bookings) {
  const items = [
    ...bookings.map((b) => ({ key: `b${b.id}`, at: b.updatedAt, href: `/host/bookings/${b.id}`, text: `${STATUS[b.status]?.label ?? b.status}: ${b.guestName} for ${b.propertyTitle}` })),
    ...properties.map((p) => ({ key: `p${p.id}`, at: p.updatedAt, href: `/host/properties/${p.id}/edit`, text: `${PROPERTY_STATUS[p.status]?.label ?? p.status}: ${p.title || "Untitled listing"}` })),
  ];
  return items.filter((i) => i.at).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
}

export default function HostOverviewView({ user, properties, bookings }) {
  const firstName = user.fullName.trim().split(/\s+/)[0];
  const published = properties.filter((p) => p.status === "published").length;
  const inReview = properties.filter((p) => p.status === "pending_review").length;
  const requests = bookings.filter((b) => b.status === "pending").length;
  const confirmed = bookings.filter((b) => b.status === "confirmed").length;
  const activity = recentActivity(properties, bookings);

  return (
    <div className="space-y-12">
      <section>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="display text-[clamp(1.9rem,3.4vw,2.6rem)]">Welcome, {firstName}</h2>
            <p className="mt-2 max-w-xl text-mute">Manage your properties, answer booking requests and keep your listings up to date.</p>
          </div>
          <Link href="/host/properties/new" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-black"><Plus className="size-5" /> Add property</Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <GuestStatCard label="Total properties" value={properties.length} href="/host/properties" />
          <GuestStatCard label="Published properties" value={published} href="/host/properties?status=published" />
          <GuestStatCard label="Pending approvals" value={inReview} href="/host/properties?status=pending_review" />
          <GuestStatCard label="New booking requests" value={requests} href="/host/bookings?status=pending" />
          <GuestStatCard label="Confirmed bookings" value={confirmed} href="/host/bookings?status=confirmed" />
        </div>
      </section>

      {properties.length === 0 && (
        <EmptyState title="Add your first property" text="Tell us about your apartment and add photos. We review every listing before it goes live." href="/host/properties/new" cta="Add property" />
      )}

      <section>
        <h2 className="heading text-[1.35rem]">Recent activity</h2>
        {activity.length === 0 ? (
          <p className="mt-3 text-mute">Nothing yet. Activity on your listings and booking requests will show up here.</p>
        ) : (
          <ul className="mt-4 border-b border-line">
            {activity.map((i) => (
              <li key={i.key} className="border-t border-line">
                <Link href={i.href} className="flex flex-wrap items-center justify-between gap-2 py-4 transition-colors hover:text-mute">
                  <span>{i.text}</span><span className="text-sm text-mute">{formatDay(i.at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
