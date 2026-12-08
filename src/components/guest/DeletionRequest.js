// src/components/guest/DeletionRequest.js
"use client";

import { useState } from "react";
import AuthInput from "@/components/auth/AuthInput";
import { Alert, SubmitButton } from "@/components/auth/FormParts";
import { formatStamp } from "@/lib/bookings/format";

export default function DeletionRequest({ existing }) {
  const [requestedAt, setRequestedAt] = useState(existing?.requestedAt ?? null);
  const [requested, setRequested] = useState(Boolean(existing));
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/guest/deletion-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ confirm }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      setRequested(true);
      setRequestedAt(data.requestedAt);
    } catch (err) {
      setError(err.message || "We could not record your request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (requested) {
    return <Alert kind="success">Your deletion request was received{requestedAt ? ` on ${formatStamp(requestedAt)}` : ""}. Our team will review it. Your account stays active until then.</Alert>;
  }
  if (!open) {
    return <button type="button" onClick={() => setOpen(true)} className="rounded-full border border-red-300 px-6 py-3 font-medium text-red-800 transition-colors hover:bg-red-50">Request account deletion</button>;
  }
  return (
    <form onSubmit={onSubmit} noValidate className="max-w-md space-y-4 rounded-2xl border border-red-200 bg-white p-5">
      <p className="font-semibold">Request deletion of your account</p>
      <p className="text-[0.95rem] text-mute">This sends a request to our team. Nothing is deleted immediately, and we may need to keep records of past bookings.</p>
      {error && <Alert>{error}</Alert>}
      <AuthInput id="confirm" name="confirm" label="Type DELETE to confirm" autoComplete="off" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-line px-4 py-3.5 font-medium transition-colors hover:bg-sand">Keep my account</button>
        <SubmitButton busy={busy} disabled={confirm !== "DELETE"}>Send request</SubmitButton>
      </div>
    </form>
  );
}
