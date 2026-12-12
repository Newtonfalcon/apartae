// src/components/admin/AdminOverviewView.js
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import GuestStatCard from "@/components/guest/GuestStatCard";
import BookingStatusBadge from "@/components/guest/BookingStatusBadge";
import { formatDay } from "@/lib/bookings/format";
import { formatNaira } from "@/lib/utils/format";

function Panel({ title, href, children, empty }) {
  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <h2 className="heading text-[1.35rem]">{title}</h2>
        {href && <Link href={href} className="text-[0.95rem] font-medium underline underline-offset-4">View all</Link>}
      </div>
      {children ? <ul className="mt-4 border-b border-line">{children}</ul> : <p className="mt-3 text-mute">{empty}</p>}
    </section>
  );
}
const Row = ({ href, left, right }) => (
  <li className="border-t border-line"><Link href={href} className="flex flex-wrap items-center justify-between gap-2 py-3.5 transition-colors hover:text-mute"><span>{left}</span><span className="text-sm text-mute">{right}</span></Link></li>
);

export default function AdminOverviewView({ data }) {
  const { counts: c, revenue, recentUsers, submissions, recentBookings, recentAudit } = data;
  const tasks = [
    ["Host applications waiting for review", c.pendingApps, "/admin/host-applications?status=pending"],
    ["Property listings waiting for review", c.pendingProps, "/admin/properties?status=pending_review"],
    ["Open support requests", c.support, "/admin/support?status=open"],
  ];
  return (
    <div className="space-y-12">
      <section>
        <h2 className="heading text-[1.35rem]">Needs attention</h2>
        <ul className="mt-4 border-b border-line">
          {tasks.map(([label, n, href]) => (
            <li key={label} className="border-t border-line">
              <Link href={href} className="flex items-center justify-between gap-3 py-4 transition-colors hover:text-mute">
                <span>{label}</span>
                <span className="flex items-center gap-3"><span className={`text-xl font-semibold tracking-[-0.03em] ${n > 0 ? "" : "text-mute"}`}>{n}</span><ArrowRight className="size-4 text-mute" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="heading text-[1.35rem]">Platform</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <GuestStatCard label="Registered users" value={c.totalUsers} href="/admin/users" />
          <GuestStatCard label="Guests" value={c.guests} href="/admin/users?role=guest" />
          <GuestStatCard label="Approved hosts" value={c.hosts} href="/admin/users?role=host" />
          <GuestStatCard label="Total properties" value={c.totalProps} href="/admin/properties" />
          <GuestStatCard label="Published properties" value={c.published} href="/admin/properties?status=published" />
          <GuestStatCard label="Pending property reviews" value={c.pendingProps} href="/admin/properties?status=pending_review" />
          <GuestStatCard label="Pending host applications" value={c.pendingApps} href="/admin/host-applications?status=pending" />
          <GuestStatCard label="Total bookings" value={c.totalBookings} href="/admin/bookings" />
          <GuestStatCard label="Confirmed bookings" value={c.confirmed} href="/admin/bookings?status=confirmed" />
          <GuestStatCard label="Pending bookings" value={c.pendingBookings} href="/admin/bookings?status=pending" />
        </div>
        <p className="mt-4 text-[0.95rem] text-mute">
          {revenue ? <>Platform revenue from {revenue.verifiedPayments} verified {revenue.verifiedPayments === 1 ? "payment" : "payments"}: <strong className="text-ink">{formatNaira(revenue.platformRevenue)}</strong></> : "Platform revenue appears here once verified payment records exist. Nothing is estimated."}
        </p>
      </section>

      <div className="grid gap-12 lg:grid-cols-2">
        <Panel title="Recent registrations" href="/admin/users" empty="No users have registered yet.">
          {recentUsers.length > 0 && recentUsers.map((u) => <Row key={u.uid} href={`/admin/users/${u.uid}`} left={<><span className="font-medium">{u.fullName}</span> <span className="text-mute">{u.role}</span></>} right={formatDay(u.createdAt)} />)}
        </Panel>
        <Panel title="Recent property submissions" href="/admin/properties?status=pending_review" empty="No listings are waiting for review.">
          {submissions.length > 0 && submissions.map((p) => <Row key={p.id} href={`/admin/properties/${p.id}`} left={<><span className="font-medium">{p.title}</span> <span className="text-mute">{p.area}</span></>} right={formatDay(p.submittedAt)} />)}
        </Panel>
        <Panel title="Recent booking activity" href="/admin/bookings" empty="No bookings yet.">
          {recentBookings.length > 0 && recentBookings.map((b) => <Row key={b.id} href={`/admin/bookings/${b.id}`} left={<><span className="font-medium">{b.reference}</span> <span className="text-mute">{b.guestName}</span></>} right={<BookingStatusBadge status={b.status} />} />)}
        </Panel>
        <Panel title="Recent admin actions" empty="No administrative actions recorded yet.">
          {recentAudit.length > 0 && recentAudit.map((a) => <li key={a.id} className="border-t border-line py-3.5"><span className="font-medium">{a.action}</span> <span className="text-mute">by {a.adminName}. {formatDay(a.createdAt)}</span></li>)}
        </Panel>
      </div>

      <section>
        <h2 className="heading text-[1.35rem]">Shortcuts</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {[["Review applications", "/admin/host-applications?status=pending"], ["Review listings", "/admin/properties?status=pending_review"], ["Manage featured", "/admin/featured"], ["Support requests", "/admin/support"], ["Settings", "/admin/settings"]].map(([label, href]) => (
            <Link key={href} href={href} className="rounded-full border border-line px-5 py-2.5 font-medium transition-colors hover:bg-sand">{label}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}
