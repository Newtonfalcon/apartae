// src/components/host/BlockDatesForm.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthInput from "@/components/auth/AuthInput";
import { Alert } from "@/components/auth/FormParts";

export default function BlockDatesForm({ propertyId, today }) {
  const router = useRouter();
  const [v, setV] = useState({ from: "", to: "", reason: "" });
  const [busy, setBusy] = useState(null);
  const [msg, setMsg] = useState(null);
  const change = (e) => setV((s) => ({ ...s, [e.target.name]: e.target.value }));

  async function send(action) {
    setMsg(null);
    if (!v.from || !v.to) { setMsg({ kind: "error", text: "Choose the first and last date." }); return; }
    setBusy(action);
    try {
      const res = await fetch(`/api/host/properties/${propertyId}/availability`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ action, ...v }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      setMsg({ kind: "success", text: action === "block" ? "Those dates are now blocked." : "Blocked dates in that range were released." });
      router.refresh();
    } catch (err) {
      setMsg({ kind: "error", text: err.message || "We could not update those dates. Please try again." });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="max-w-xl space-y-4">
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <div className="grid gap-3 sm:grid-cols-2">
        <AuthInput id="blockFrom" name="from" type="date" label="First date" min={today} value={v.from} onChange={change} />
        <AuthInput id="blockTo" name="to" type="date" label="Last date (included)" min={v.from || today} value={v.to} onChange={change} />
      </div>
      <AuthInput id="blockReason" name="reason" label="Note to yourself (optional)" maxLength={100} value={v.reason} onChange={change} />
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={Boolean(busy)} onClick={() => send("block")} className="rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-black disabled:opacity-60">{busy === "block" ? "Blocking…" : "Block dates"}</button>
        <button type="button" disabled={Boolean(busy)} onClick={() => send("unblock")} className="rounded-full border border-line px-6 py-3 font-medium transition-colors hover:bg-sand disabled:opacity-60">{busy === "unblock" ? "Unblocking…" : "Unblock dates"}</button>
      </div>
    </div>
  );
}