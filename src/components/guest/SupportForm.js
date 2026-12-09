// src/components/guest/SupportForm.js
"use client";

import { useState } from "react";
import AuthInput from "@/components/auth/AuthInput";
import { Alert, SubmitButton } from "@/components/auth/FormParts";
import { supportSchema, validate } from "@/lib/guest/validation";

const field = "w-full rounded-xl border bg-white px-4 py-3 text-[1rem] outline-none transition-colors placeholder:text-mute/70 focus:border-ink";

export default function SupportForm({ bookings = [], initialBookingId = "", endpoint = "/api/guest/support" }) {
  const [values, setValues] = useState({ subject: "", bookingId: initialBookingId, message: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [reference, setReference] = useState(null);
  const [busy, setBusy] = useState(false);

  const change = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setFormError("");
    const { values: clean, errors: found } = validate(supportSchema, values);
    setErrors(found ?? {});
    if (!clean) return;

    setBusy(true);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(clean),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        throw new Error(data.message);
      }
      setReference(data.reference); // only shown once the server has stored the request
      setValues({ subject: "", bookingId: "", message: "" });
    } catch (err) {
      setFormError(err.message || "We could not send your request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-xl space-y-5">
      {reference && <Alert kind="success">Your request was saved. Reference {reference}. Keep it handy if you contact us again.</Alert>}
      {formError && <Alert>{formError}</Alert>}
      <AuthInput id="subject" name="subject" label="Subject" value={values.subject} onChange={change} error={errors.subject} />
      {bookings.length > 0 && (
      <div>
        <label htmlFor="bookingId" className="mb-1.5 block text-sm font-semibold">Related booking (optional)</label>
        <select id="bookingId" name="bookingId" value={values.bookingId} onChange={change} className={`${field} border-line`}>
          <option value="">Not about a booking</option>
          {bookings.map((b) => <option key={b.id} value={b.id}>{b.reference}: {b.title}</option>)}
        </select>
      </div>
      )}
      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-semibold">How can we help?</label>
        <textarea id="message" name="message" rows={6} value={values.message} onChange={change} aria-invalid={errors.message ? true : undefined} aria-describedby={errors.message ? "message-error" : undefined} className={`${field} ${errors.message ? "border-red-700" : "border-line"}`} />
        {errors.message && <p id="message-error" className="mt-1.5 text-sm text-red-700">{errors.message}</p>}
      </div>
      <SubmitButton busy={busy}>Send request</SubmitButton>
    </form>
  );
}