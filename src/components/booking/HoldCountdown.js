// src/components/booking/HoldCountdown.js
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Display only. The server decides when a hold really expires, so when this reaches zero it just refreshes the page
// and the server settles the booking.
export default function HoldCountdown({ expiresAt }) {
  const router = useRouter();
  const target = Date.parse(expiresAt);
  const [left, setLeft] = useState(null);

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.floor((target - Date.now()) / 1000)));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [target]);

  useEffect(() => { if (left === 0) router.refresh(); }, [left, router]);

  if (left === null) return <span className="font-semibold">…</span>;
  if (left === 0) return <span className="font-semibold">expired</span>;
  const m = String(Math.floor(left / 60)).padStart(2, "0");
  const s = String(left % 60).padStart(2, "0");
  return <span className="font-semibold tabular-nums" role="timer">{m}:{s}</span>;
}