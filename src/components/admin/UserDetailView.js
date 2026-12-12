// src/components/admin/UserDetailView.js
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import BookingStatusBadge from "@/components/guest/BookingStatusBadge";
import PropertyStatusBadge from "@/components/host/PropertyStatusBadge";
import AdminActions from "./AdminActions";
import AuditHistory from "./AuditHistory";
import Badge from "./Badge";
import DefList from "./DefList";
import { ROLE_LABEL, USER_STATUS } from "@/lib/admin/constants";
import { formatDay, formatStamp } from "@/lib/bookings/format";

const List = ({ title, items, href, empty, badge }) => (
  <div>
    <h3 className="font-semibold">{title}</h3>
    {items.length === 0 ? <p className="mt-2 text-[0.95rem] text-mute">{empty}</p> : (
      <ul className="mt-2 border-b border-line">
        {items.map((i) => <li key={i.id} className="border-t border-line"><Link href={href(i)} className="flex items-center justify-between gap-3 py-3 text-[0.95rem] transition-colors hover:text-mute"><span>{i.reference ? <><span className="font-medium">{i.reference}</span> <span className="text-mute">{i.title}</span></> : i.title}</span>{badge(i)}</Link></li>)}
      </ul>
    )}
  </div>
);

export default function UserDetailView({ data, viewer }) {
  const { user: u, lastSignIn, properties, guestBookings, hostBookings, supportCount, applicationStatus, audit } = data;
  const protectedAccount = u.role === "admin" || u.uid === viewer.uid;
  const actions = [];
  if (!protectedAccount) {
    if (u.accountStatus === "active") actions.push({ key: "suspend", label: "Suspend account", body: { action: "suspend" }, variant: "danger", reason: true, help: "The person is signed out and cannot sign in until reactivated. Their data is kept." });
    else actions.push({ key: "reactivate", label: "Reactivate account", body: { action: "reactivate" }, variant: "primary", reason: true, help: "The person can sign in again." });
  }
  return (
    <div className="space-y-12">
      <div>
        <Link href="/admin/users" className="inline-flex items-center gap-2 text-[0.95rem] text-mute transition-colors hover:text-ink"><ArrowLeft className="size-4" /> All users</Link>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <h2 className="display text-[clamp(1.7rem,3vw,2.3rem)]">{u.fullName}</h2>
          <Badge meta={USER_STATUS[u.accountStatus]} />
          <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold">{ROLE_LABEL[u.role]}</span>
        </div>
        <p className="mt-2 text-mute">{u.email}</p>
      </div>

      {actions.length > 0 ? <AdminActions endpoint={`/api/admin/users/${u.uid}`} actions={actions} /> : <p className="max-w-xl rounded-2xl bg-sand p-5">{u.uid === viewer.uid ? "You cannot change your own account from here." : "Administrator accounts are managed from the server, not from this page."}</p>}
      {u.suspendedReason && <p className="max-w-xl text-[0.95rem]">Suspension reason: {u.suspendedReason}</p>}

      <section className="rounded-2xl border border-line bg-white p-5">
        <DefList columns="sm:grid-cols-3" items={[["Registered", formatDay(u.createdAt)], ["Last sign-in", lastSignIn ? formatStamp(new Date(lastSignIn).toISOString()) : "Not available"], ["Email verified", u.emailVerified ? "Yes" : "No"], ["Host application", applicationStatus ?? "None"], ["Support requests", supportCount], ["Properties", properties.length]]} />
      </section>

      <section className="grid gap-10 lg:grid-cols-2">
        <List title="Properties" items={properties} href={(p) => `/admin/properties/${p.id}`} empty="No properties." badge={(p) => <PropertyStatusBadge status={p.status} />} />
        <List title="Bookings as guest" items={guestBookings} href={(b) => `/admin/bookings/${b.id}`} empty="No bookings as a guest." badge={(b) => <BookingStatusBadge status={b.status} />} />
        {u.role === "host" && <List title="Bookings as host" items={hostBookings} href={(b) => `/admin/bookings/${b.id}`} empty="No bookings for this host." badge={(b) => <BookingStatusBadge status={b.status} />} />}
      </section>
      <AuditHistory entries={audit} />
    </div>
  );
}
