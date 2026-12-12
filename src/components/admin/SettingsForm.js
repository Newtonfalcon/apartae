// src/components/admin/SettingsForm.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthInput from "@/components/auth/AuthInput";
import { Alert, SubmitButton } from "@/components/auth/FormParts";
import { settingsSchema, validate } from "@/lib/admin/validation";

const str = (v) => (typeof v === "boolean" ? v : String(v ?? ""));

export default function SettingsForm({ initial }) {
  const router = useRouter();
  const [v, setV] = useState(Object.fromEntries(Object.entries(initial).map(([k, x]) => [k, str(x)])));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const change = (e) => setV((x) => ({ ...x, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const input = (name, label, extra = {}) => <AuthInput id={name} name={name} label={label} value={v[name]} onChange={change} error={errors[name]} {...extra} />;

  async function submit(e) {
    e.preventDefault();
    setMessage(null);
    const { values, errors: found } = validate(settingsSchema, v);
    setErrors(found ?? {});
    if (!values) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(values) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      setMessage({ kind: "success", text: "Settings saved and recorded in the audit log." });
      router.refresh();
    } catch (err) {
      setMessage({ kind: "error", text: err.message || "We could not save the settings." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl space-y-12">
      {message && <Alert kind={message.kind}>{message.text}</Alert>}

      <section className="space-y-5">
        <h2 className="heading text-[1.35rem]">Platform</h2>
        {input("platformName", "Platform name")}
        {input("city", "Primary city")}
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white px-4 py-3.5 has-[:checked]:border-ink has-[:checked]:bg-sand">
          <input type="checkbox" name="acceptingHostApplications" checked={v.acceptingHostApplications} onChange={change} className="mt-1 size-4 accent-ink" />
          <span><span className="font-semibold">Accepting host applications</span><span className="block text-sm text-mute">Turn this off to pause new applications. It takes effect immediately.</span></span>
        </label>
      </section>

      <section className="space-y-5">
        <h2 className="heading text-[1.35rem]">Contact and support</h2>
        {input("contactEmail", "Contact email", { type: "email" })}
        {input("supportEmail", "Support email", { type: "email" })}
        {input("supportPhone", "Support phone (optional)", { type: "tel" })}
        <p className="text-sm text-mute">Contact details shown across the site still come from the site code. They will switch to these values in a later update.</p>
      </section>

      <section className="space-y-5">
        <h2 className="heading text-[1.35rem]">Booking configuration</h2>
        <p className="text-sm text-mute">Stored now and applied when the booking and payment engines go live.</p>
        {input("bookingRequestExpiryHours", "Hours before an unanswered request expires", { inputMode: "numeric" })}
        {input("maxBookingNights", "Maximum nights per booking", { inputMode: "numeric" })}
        {input("serviceFeePercent", "Service fee (%)", { inputMode: "numeric", hint: "0 means no fee. Not applied until payments are live." })}
      </section>

      <section className="space-y-5">
        <h2 className="heading text-[1.35rem]">Featured listings</h2>
        {input("maxFeatured", "Maximum featured listings", { inputMode: "numeric", hint: "Enforced on the Featured listings page right now." })}
        {input("featuredDefaultDays", "Default featured duration (days)", { inputMode: "numeric", hint: "Pre-fills the end date when you feature a listing." })}
      </section>

      <div className="max-w-[240px]"><SubmitButton busy={busy}>Save settings</SubmitButton></div>
    </form>
  );
}
