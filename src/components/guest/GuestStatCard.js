// src/components/guest/GuestStatCard.js
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function GuestStatCard({ label, value, href }) {
  return (
    <Link href={href} className="group block rounded-2xl border border-line bg-white p-5 transition-colors hover:border-sand-deep">
      <p className="text-sm text-mute">{label}</p>
      <p className="mt-1 flex items-end justify-between text-3xl font-semibold tracking-[-0.03em]">
        {value}
        <ArrowRight className="mb-1.5 size-5 text-mute transition-transform group-hover:translate-x-0.5" />
      </p>
    </Link>
  );
}
