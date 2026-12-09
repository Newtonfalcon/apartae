// src/components/guest/BookingStatusBadge.js
import { STATUS } from "@/lib/bookings/format";

export const TONES = {
  pending: "bg-sand text-ink",
  attention: "bg-sand-deep/60 text-ink",
  good: "bg-forest/10 text-forest",
  neutral: "bg-line text-ink",
  bad: "bg-red-50 text-red-800",
};

export default function BookingStatusBadge({ status }) {
  const meta = STATUS[status] ?? { label: status, tone: "neutral" };
  return <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${TONES[meta.tone]}`}>{meta.label}</span>;
}