// src/components/host/BookingResponseButtons.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, SubmitButton } from "@/components/auth/FormParts";

const COPY = {
  accept: { title: "Accept this request?", text: "The booking moves to payment. The guest is asked to pay, and these dates are held for them.", confirm: "Yes, accept" },
  decline: { title: "Decline this request?", text: "The guest is told these dates are unavailable, and the dates are released. This cannot be undone.", confirm: "Yes, decline" },
};

export default function BookingResponseButtons({ bookingId }) {
  const router = useRouter();
  const [choice, setChoice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/host/bookings/${bookingId}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ decision: choice }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      router.refresh();
    } catch (err) {
      setError(err.message || "We could not update this booking. Please try again.");
      setBusy(false);
    }
  }

  if (!choice) {
    return (
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => setChoice("accept")} className="rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-black">Accept request</button>
        <button type="button" onClick={() => setChoice("decline")} className="rounded-full border border-line px-6 py-3 font-medium transition-colors hover:bg-sand">Decline</button>
      </div>
    );
  }
  const c = COPY[choice];
  return (
    <form onSubmit={submit} className="max-w-md space-y-4 rounded-2xl border border-line bg-white p-5">
      <p className="font-semibold">{c.title}</p>
      <p className="text-[0.95rem] text-mute">{c.text}</p>
      {error && <Alert>{error}</Alert>}
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => { setChoice(null); setError(""); }} disabled={busy} className="rounded-xl border border-line px-4 py-3.5 font-medium transition-colors hover:bg-sand disabled:opacity-60">Back</button>
        <SubmitButton busy={busy}>{c.confirm}</SubmitButton>
      </div>
    </form>
  );
}
