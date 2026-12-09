// src/components/host/PropertyStatusBadge.js
import { TONES } from "@/components/guest/BookingStatusBadge";
import { PROPERTY_STATUS } from "@/lib/host/constants";

export default function PropertyStatusBadge({ status }) {
  const meta = PROPERTY_STATUS[status] ?? { label: status, tone: "neutral" };
  return <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${TONES[meta.tone]}`}>{meta.label}</span>;
}
