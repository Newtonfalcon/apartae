// src/components/admin/NoteForm.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, SubmitButton } from "@/components/auth/FormParts";
import { TextArea } from "@/components/host/PropertyFields";

export default function NoteForm({ endpoint, label = "Add an internal note" }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (text.trim().length < 3) return setError("Write at least a few words.");
    setBusy(true);
    setError("");
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ text }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      setText("");
      router.refresh();
    } catch (err) {
      setError(err.message || "We could not save the note.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} noValidate className="max-w-lg space-y-3">
      <TextArea id="note" name="note" label={label} rows={3} value={text} onChange={(e) => setText(e.target.value)} hint="Only administrators can see internal notes." />
      {error && <Alert>{error}</Alert>}
      <div className="max-w-[200px]"><SubmitButton busy={busy}>Save note</SubmitButton></div>
    </form>
  );
}
