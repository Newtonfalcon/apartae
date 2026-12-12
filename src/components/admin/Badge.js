// src/components/admin/Badge.js
import { TONES } from "@/components/guest/BookingStatusBadge";

// Generic status pill that reuses the existing tone palette. `meta` is { label, tone }.
export default function Badge({ meta, fallback = "Unknown" }) {
  const m = meta ?? { label: fallback, tone: "neutral" };
  return <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${TONES[m.tone]}`}>{m.label}</span>;
}
