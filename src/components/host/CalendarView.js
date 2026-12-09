// src/components/host/CalendarView.js
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import BookingStatusBadge from "@/components/guest/BookingStatusBadge";
import { dayState, monthGrid, monthKey, monthLabel, shiftMonth } from "@/lib/host/calendar";
import { formatRange } from "@/lib/bookings/format";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const cell = {
  booked: "bg-forest/10 font-semibold text-forest",
  pending: "bg-sand-deep/60 font-medium",
  unavailable: "bg-line text-mute line-through",
  free: "",
};
const nav = "grid size-11 place-items-center rounded-full border border-line transition-colors hover:bg-sand";

export default function CalendarView({ month, properties, selectedId, bookings, unavailable, today }) {
  const href = (m, id = selectedId) => `/host/calendar?month=${monthKey(m)}&property=${id}`;
  const monthBookings = bookings.filter((b) => b.status !== "declined").sort((a, b) => a.checkIn.localeCompare(b.checkIn));

  return (
    <div>
      <p className="max-w-xl text-mute">See booked nights, pending requests and unavailable dates for each property. This calendar is read-only: confirmed reservations can never be overwritten.</p>

      <nav aria-label="Choose property" className="-mx-5 mt-6 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <ul className="flex gap-1">
          {properties.map((p) => (
            <li key={p.id} className="shrink-0">
              <Link href={href(month, p.id)} aria-current={p.id === selectedId ? "page" : undefined} className={`block whitespace-nowrap rounded-full px-4 py-2 text-[0.95rem] transition-colors ${p.id === selectedId ? "bg-ink font-medium text-paper" : "text-mute hover:bg-sand hover:text-ink"}`}>{p.title}</Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6 flex items-center justify-between gap-3">
        <h2 className="heading text-[1.35rem]">{monthLabel(month)}</h2>
        <div className="flex gap-2">
          <Link href={href(shiftMonth(month, -1))} aria-label="Previous month" className={nav}><ChevronLeft className="size-5" /></Link>
          <Link href={href(shiftMonth(month, 1))} aria-label="Next month" className={nav}><ChevronRight className="size-5" /></Link>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white">
        <table className="w-full table-fixed border-collapse text-center">
          <thead>
            <tr>{WEEKDAYS.map((d) => <th key={d} scope="col" className="border-b border-line py-2.5 text-xs font-semibold text-mute">{d}</th>)}</tr>
          </thead>
          <tbody>
            {monthGrid(month).map((week) => (
              <tr key={week[0].iso}>
                {week.map((c) => {
                  const s = dayState(c.iso, bookings, unavailable);
                  const kind = s.booked ? "booked" : s.pending ? "pending" : s.unavailable ? "unavailable" : "free";
                  return (
                    <td key={c.iso} aria-label={`${c.iso}${kind === "free" ? "" : `, ${kind}`}`} className={`h-12 border-b border-r border-line p-0 text-[0.95rem] last:border-r-0 sm:h-16 ${c.inMonth ? cell[kind] : "bg-paper/60 text-mute/50"}`}>
                      <span className={`inline-grid size-8 place-items-center rounded-full ${c.iso === today ? "ring-1 ring-ink" : ""}`}>{c.day}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-mute">
        <li className="flex items-center gap-2"><span className="size-3.5 rounded bg-forest/10 ring-1 ring-forest/30" /> Booked</li>
        <li className="flex items-center gap-2"><span className="size-3.5 rounded bg-sand-deep/60" /> Pending request</li>
        <li className="flex items-center gap-2"><span className="size-3.5 rounded bg-line" /> Unavailable</li>
      </ul>

      <section className="mt-10">
        <h3 className="heading text-[1.35rem]">Reservations this month</h3>
        {monthBookings.length === 0 ? (
          <p className="mt-3 text-mute">No reservations or requests for this property in {monthLabel(month)}.</p>
        ) : (
          <ul className="mt-4 border-b border-line">
            {monthBookings.map((b) => (
              <li key={b.id} className="border-t border-line">
                <Link href={`/host/bookings/${b.id}`} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <span><span className="font-semibold">{b.guestName}</span> <span className="text-mute">{formatRange(b.checkIn, b.checkOut)}</span></span>
                  <BookingStatusBadge status={b.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
