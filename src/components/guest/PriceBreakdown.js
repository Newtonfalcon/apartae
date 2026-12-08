// src/components/guest/PriceBreakdown.js
import { formatNaira } from "@/lib/utils/format";

export default function PriceBreakdown({ booking }) {
  const rows = [[`${formatNaira(booking.nightlyPrice)} × ${booking.nights} ${booking.nights === 1 ? "night" : "nights"}`, booking.nightlyPrice * booking.nights]];
  if (booking.serviceFee) rows.push(["Service fee", booking.serviceFee]);
  return (
    <dl className="rounded-2xl border border-line bg-white p-5">
      {rows.map(([label, amount]) => (
        <div key={label} className="flex justify-between gap-4 py-1.5">
          <dt className="text-mute">{label}</dt>
          <dd>{formatNaira(amount)}</dd>
        </div>
      ))}
      <div className="mt-2 flex justify-between gap-4 border-t border-line pt-4 font-semibold">
        <dt>Total</dt>
        <dd>{formatNaira(booking.total)}</dd>
      </div>
    </dl>
  );
}
