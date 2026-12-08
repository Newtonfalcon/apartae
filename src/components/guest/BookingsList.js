// src/components/guest/BookingsList.js
import Link from "next/link";
import BookingCard from "./BookingCard";
import EmptyState from "./EmptyState";
import { STATUS, STATUS_KEYS } from "@/lib/bookings/format";

export default function BookingsList({ bookings, status }) {
  const counts = Object.fromEntries(STATUS_KEYS.map((k) => [k, bookings.filter((b) => b.status === k).length]));
  const active = STATUS_KEYS.includes(status) ? status : "all";
  const shown = active === "all" ? bookings : bookings.filter((b) => b.status === active);
  const chips = [{ key: "all", label: "All", count: bookings.length }, ...STATUS_KEYS.filter((k) => counts[k] > 0 || k === active).map((k) => ({ key: k, label: STATUS[k].label, count: counts[k] }))];

  return (
    <div>
      <p className="max-w-xl text-mute">Every request you have sent, from first message to checkout. Most recent activity first.</p>
      <nav aria-label="Filter bookings by status" className="-mx-5 mt-6 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <ul className="flex gap-1">
          {chips.map(({ key, label, count }) => {
            const on = key === active;
            return (
              <li key={key} className="shrink-0">
                <Link
                  href={key === "all" ? "/guest/bookings" : `/guest/bookings?status=${key}`}
                  aria-current={on ? "page" : undefined}
                  className={`block whitespace-nowrap rounded-full px-4 py-2 text-[0.95rem] transition-colors ${on ? "bg-ink font-medium text-paper" : "text-mute hover:bg-sand hover:text-ink"}`}
                >
                  {label} <span className={on ? "text-paper/70" : "text-mute"}>{count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-6">
        {shown.length > 0 ? (
          <div className="space-y-4">{shown.map((b) => <BookingCard key={b.id} booking={b} />)}</div>
        ) : (
          <EmptyState
            title={bookings.length === 0 ? "No bookings yet" : "Nothing here"}
            text={bookings.length === 0 ? "When you send a booking request, it will appear here with its status." : "No bookings have this status."}
            cta={bookings.length === 0 ? "Find your next stay" : null}
          />
        )}
      </div>
    </div>
  );
}
