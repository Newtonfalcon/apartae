// src/components/booking/CancelBookingButton.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, SubmitButton } from "@/components/auth/FormParts";

export default function CancelBookingButton({ bookingId, status }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function confirm(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/guest/bookings/${bookingId}/cancel`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({}) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      router.refresh();
    } catch (err) {
      setError(err.message || "We could not cancel this booking. Please try again.");
      setBusy(false);
    }
  }

  if (!open) return <button type="button" onClick={() => setOpen(true)} className="rounded-full border border-line px-6 py-3 font-medium transition-colors hover:bg-sand">{status === "pending" ? "Cancel request" : "Cancel booking"}</button>;
  return (
    <form onSubmit={confirm} className="max-w-md space-y-4 rounded-2xl border border-line bg-white p-5">
      <p className="font-semibold">Cancel this {status === "pending" ? "request" : "booking"}?</p>
      <p className="text-[0.95rem] text-mute">{status === "pending" ? "The host will no longer see this request." : "The dates held for you will be released. You have not been charged."} This cannot be undone.</p>
      {error && <Alert>{error}</Alert>}
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => setOpen(false)} disabled={busy} className="rounded-xl border border-line px-4 py-3.5 font-medium transition-colors hover:bg-sand disabled:opacity-60">Keep it</button>
        <SubmitButton busy={busy}>Yes, cancel</SubmitButton>
      </div>
    </form>
  );
}