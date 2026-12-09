// src/components/host/EarningsView.js
import { Wallet } from "lucide-react";
import { formatDay } from "@/lib/bookings/format";
import { formatNaira } from "@/lib/utils/format";

const LABEL = { pending: "Pending payout", paid_out: "Paid out" };

export default function EarningsView({ payments, summary }) {
  if (payments.length === 0) {
    return (
      <div className="max-w-xl rounded-2xl bg-sand p-8">
        <Wallet className="size-6" />
        <p className="mt-4 font-semibold">Earnings are not available yet</p>
        <p className="mt-1 text-mute">Payments and payouts will be switched on once payment integration is complete. Until then there is nothing to show, and no earnings are estimated or invented. Your total earnings, pending payouts, completed payouts and transaction history will appear here.</p>
      </div>
    );
  }
  const stats = [["Total earnings", summary.total], ["Pending payouts", summary.pending], ["Completed payouts", summary.paidOut]];
  return (
    <div className="space-y-10">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-line bg-white p-5">
            <p className="text-sm text-mute">{label}</p>
            <p className="mt-1 text-2xl font-semibold tracking-[-0.03em]">{formatNaira(value)}</p>
          </div>
        ))}
      </div>
      <section>
        <h2 className="heading text-[1.35rem]">Transaction history</h2>
        <ul className="mt-4 border-b border-line">
          {payments.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-4">
              <span><span className="font-semibold">{p.bookingReference ?? "Payment"}</span> <span className="text-mute">{formatDay(p.createdAt)}</span></span>
              <span className="flex items-center gap-4"><span className="text-sm text-mute">{LABEL[p.status] ?? p.status}</span><span className="font-semibold">{formatNaira(p.amount)}</span></span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
