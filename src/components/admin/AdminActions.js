// src/components/admin/AdminActions.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, SubmitButton } from "@/components/auth/FormParts";
import { TextArea } from "@/components/host/PropertyFields";

// A row of admin action buttons. Every action opens a confirmation panel; actions that need a reason
// (`reason: true`) cannot be sent without one. The server re-validates everything: this is only the interface.
//   actions: [{ key, label, body, variant: "primary" | "danger" | "secondary", reason: boolean, help }]
export default function AdminActions({ endpoint, method = "POST", actions }) {
  const router = useRouter();
  const [choice, setChoice] = useState(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const style = { primary: "bg-ink text-paper hover:bg-black", danger: "border border-red-300 text-red-800 hover:bg-red-50", secondary: "border border-line hover:bg-sand" };
  const close = () => { setChoice(null); setReason(""); setError(""); };

  async function submit(e) {
    e.preventDefault();
    if (choice.reason && reason.trim().length < 5) return setError("Please enter a reason (at least 5 characters).");
    setBusy(true);
    setError("");
    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ ...choice.body, ...(reason.trim() ? { [choice.reasonField ?? "reason"]: reason.trim() } : {}) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error([data.message, ...(data.details ?? [])].filter(Boolean).join(" "));
      close();
      router.refresh();
    } catch (err) {
      setError(err.message || "That did not work. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!choice) {
    return (
      <div className="flex flex-wrap gap-3">
        {actions.map((a) => (
          <button key={a.key} type="button" onClick={() => setChoice(a)} className={`rounded-full px-6 py-3 font-medium transition-colors ${style[a.variant ?? "secondary"]}`}>{a.label}</button>
        ))}
      </div>
    );
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-lg space-y-4 rounded-2xl border border-line bg-white p-5">
      <p className="font-semibold">{choice.label}?</p>
      {choice.help && <p className="text-[0.95rem] text-mute">{choice.help}</p>}
      {choice.reason !== undefined && (
        <TextArea id="admin-reason" name="reason" label={choice.reason ? "Reason (required)" : "Note (optional)"} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} hint="Recorded in the audit log." />
      )}
      {error && <Alert>{error}</Alert>}
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={close} disabled={busy} className="rounded-xl border border-line px-4 py-3.5 font-medium transition-colors hover:bg-sand disabled:opacity-60">Back</button>
        <SubmitButton busy={busy}>Confirm</SubmitButton>
      </div>
    </form>
  );
}
