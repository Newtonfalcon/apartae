// src/components/guest/AccountActions.js
"use client";

import { useState } from "react";
import { Alert } from "@/components/auth/FormParts";
import { useAuth } from "@/hooks/useAuth";
import { getAuthErrorMessage, requestPasswordReset } from "@/lib/auth/auth.service";

export default function AccountActions({ email }) {
  const { signOut } = useAuth();
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  async function sendReset() {
    setBusy(true);
    setMessage(null);
    try {
      await requestPasswordReset(email);
      setMessage({ kind: "success", text: `If this account uses a password, we have sent a reset link to ${email}.` });
    } catch (err) {
      setMessage({ kind: "error", text: getAuthErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md space-y-4">
      {message && <Alert kind={message.kind}>{message.text}</Alert>}
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={sendReset} disabled={busy} className="rounded-full border border-line px-6 py-3 font-medium transition-colors hover:bg-sand disabled:opacity-60">Send password reset email</button>
        <button type="button" onClick={signOut} className="rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-black">Log out</button>
      </div>
    </div>
  );
}
