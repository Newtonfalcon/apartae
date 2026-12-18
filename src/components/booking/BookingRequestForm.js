// src/components/booking/BookingRequestForm.js
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthInput from "@/components/auth/AuthInput";
import { Alert, SubmitButton } from "@/components/auth/FormParts";
import PriceBreakdown from "@/components/guest/PriceBreakdown";
import { SelectField, TextArea } from "@/components/host/PropertyFields";

// The price shown here always comes from the server quote. The browser never calculates or sends a price.
export default function BookingRequestForm({ listing, today }) {
  const router = useRouter();
  const [v, setV] = useState({ checkIn: "", checkOut: "", guests: "1", message: "" });
  const [quote, setQuote] = useState(null);
  const [quoting, setQuoting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const key = useRef(null); // idempotency key: one per distinct request, so a double click cannot book twice

  const change = (e) => { key.current = null; setError(null); setQuote(null); setV((s) => ({ ...s, [e.target.name]: e.target.value })); };

  useEffect(() => {
    if (!v.checkIn || !v.checkOut) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setQuoting(true);
      try {
        const res = await fetch("/api/bookings/quote", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal, body: JSON.stringify({ propertyId: listing.id, checkIn: v.checkIn, checkOut: v.checkOut, guests: v.guests }) });
        setQuote(await res.json().catch(() => null));
      } catch (e) {
        if (e.name !== "AbortError") setQuote(null);
      } finally {
        setQuoting(false);
      }
    }, 350);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [v.checkIn, v.checkOut, v.guests, listing.id]);

  async function onSubmit(e) {
    e.preventDefault();
    if (busy) return;
    if (!v.checkIn || !v.checkOut) { setError({ text: "Choose your check-in and check-out dates." }); return; }
    key.current ??= crypto.randomUUID().replaceAll("-", "");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ propertyId: listing.id, ...v, idempotencyKey: key.current }) });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) { router.push(`/login?next=${encodeURIComponent(`/properties/${listing.slug}`)}`); return; }
      if (!res.ok) throw Object.assign(new Error(data.message), { status: res.status });
      router.push(`/booking/${data.booking.id}`);
    } catch (err) {
      setError({ text: err.message || "We could not send your request. Please try again.", verify: err.status === 403 && /verify/i.test(err.message) });
      setBusy(false);
    }
  }

  const ok = quote?.ok;
  const priced = ok && quote.pricing;
  return (
    <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <AuthInput id="checkIn" name="checkIn" type="date" label="Check in" min={today} value={v.checkIn} onChange={change} />
        <AuthInput id="checkOut" name="checkOut" type="date" label="Check out" min={v.checkIn || today} value={v.checkOut} onChange={change} />
      </div>
      <SelectField id="guests" name="guests" label="Guests" value={v.guests} onChange={change}>
        {Array.from({ length: listing.maxGuests }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1} {i === 0 ? "guest" : "guests"}</option>)}
      </SelectField>
      <TextArea id="message" name="message" label="Message to the host (optional)" rows={3} maxLength={500} value={v.message} onChange={change} />

      {quoting && <p className="text-sm text-mute" aria-live="polite">Checking availability…</p>}
      {quote && !quote.ok && <Alert>{quote.message}</Alert>}
      {ok && !quote.available && <Alert>{quote.message}</Alert>}
      {ok && quote.available && (
        <div aria-live="polite">
          <PriceBreakdown booking={{ nightlyPrice: priced.nightlyRate, nights: priced.nights, cleaningFee: priced.cleaningFee, serviceFee: priced.serviceFee, total: priced.total }} />
          <p className="mt-2 text-sm text-mute">You will not be charged yet. The host reviews your request first.</p>
        </div>
      )}
      {error && <Alert>{error.text}{error.verify && <> <Link href="/verify-email" className="font-medium underline underline-offset-4">Verify your email</Link></>}</Alert>}

      <SubmitButton busy={busy} disabled={busy || quoting || (ok && !quote.available)}>Request to book</SubmitButton>
    </form>
  );
}