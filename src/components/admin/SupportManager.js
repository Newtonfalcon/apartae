// src/components/admin/SupportManager.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Badge from "./Badge";
import { Alert, SubmitButton } from "@/components/auth/FormParts";
import { SelectField, TextArea } from "@/components/host/PropertyFields";
import { SUPPORT_STATUS } from "@/lib/admin/constants";
import { formatStamp } from "@/lib/bookings/format";

export default function SupportManager({ request: r, admins }) {
  const router = useRouter();
  const [status, setStatus] = useState(r.status);
  const [assignedTo, setAssignedTo] = useState(r.assignedTo ?? "");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const body = { status, assignedTo: assignedTo || null, ...(note.trim().length >= 2 ? { note: note.trim() } : {}) };
      const res = await fetch(`/api/admin/support/${r.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      setNote("");
      setMessage({ kind: "success", text: "Saved." });
      router.refresh();
    } catch (err) {
      setMessage({ kind: "error", text: err.message || "We could not save your changes." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="rounded-2xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-mute">{r.reference}. {formatStamp(r.createdAt)}{r.bookingReference ? `. Booking ${r.bookingReference}` : ""}</p>
          <h3 className="mt-1 font-semibold">{r.subject}</h3>
          <p className="text-[0.95rem] text-mute">{r.fullName} ({r.email})</p>
        </div>
        <Badge meta={SUPPORT_STATUS[r.status]} />
      </div>
      <p className="mt-3 whitespace-pre-line">{r.message}</p>
      {r.internalNotes.length > 0 && (
        <ul className="mt-4 space-y-2">{r.internalNotes.map((n, i) => <li key={i} className="rounded-xl bg-sand p-3 text-[0.95rem]">{n.text}<span className="block text-sm text-mute">{n.byName}. {formatStamp(n.at)}</span></li>)}</ul>
      )}
      <form onSubmit={save} className="mt-5 space-y-4 border-t border-line pt-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField id={`status-${r.id}`} label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
            {Object.entries(SUPPORT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </SelectField>
          <SelectField id={`assign-${r.id}`} label="Assigned to" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
            <option value="">Unassigned</option>
            {admins.map((a) => <option key={a.uid} value={a.uid}>{a.fullName}</option>)}
          </SelectField>
        </div>
        <TextArea id={`note-${r.id}`} label="Internal note (optional)" rows={2} value={note} onChange={(e) => setNote(e.target.value)} hint="Only administrators can see internal notes." />
        {message && <Alert kind={message.kind}>{message.text}</Alert>}
        <div className="max-w-[200px]"><SubmitButton busy={busy}>Save</SubmitButton></div>
      </form>
    </li>
  );
}
