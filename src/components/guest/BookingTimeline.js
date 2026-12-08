// src/components/guest/BookingTimeline.js
import { STATUS, buildTimeline, formatStamp } from "@/lib/bookings/format";

export default function BookingTimeline({ booking }) {
  const events = buildTimeline(booking);
  return (
    <ol className="ml-2 border-l border-line">
      {events.map((e, i) => {
        const current = i === events.length - 1;
        return (
          <li key={`${e.status}-${i}`} className="relative pb-6 pl-6 last:pb-0">
            <span className={`absolute -left-[5px] top-1.5 size-2.5 rounded-full ${current ? "bg-ink" : "bg-sand-deep"}`} />
            <p className={current ? "font-semibold" : "text-mute"}>{STATUS[e.status]?.timeline ?? e.status}</p>
            {e.at && <p className="text-sm text-mute">{formatStamp(e.at)}</p>}
          </li>
        );
      })}
    </ol>
  );
}
