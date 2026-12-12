// src/components/admin/AuditHistory.js
import { formatStamp } from "@/lib/bookings/format";

const short = (v) => (v && typeof v === "object" ? Object.entries(v).map(([k, x]) => `${k}: ${String(x)}`).join(", ") : "");

export default function AuditHistory({ entries, title = "Audit history" }) {
  return (
    <section>
      <h3 className="heading text-[1.35rem]">{title}</h3>
      {entries.length === 0 ? (
        <p className="mt-3 text-mute">No administrative actions have been recorded yet.</p>
      ) : (
        <ol className="mt-4 ml-2 border-l border-line">
          {entries.map((e) => (
            <li key={e.id} className="relative pb-5 pl-6 last:pb-0">
              <span className="absolute -left-[5px] top-1.5 size-2.5 rounded-full bg-sand-deep" />
              <p className="font-medium">{e.action}</p>
              <p className="text-sm text-mute">{e.adminName}. {formatStamp(e.createdAt)}</p>
              {(e.previous || e.next) && <p className="text-sm text-mute">{short(e.previous)} → {short(e.next)}</p>}
              {e.reason && <p className="mt-1 text-[0.95rem]">Reason: {e.reason}</p>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
