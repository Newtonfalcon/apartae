// src/components/guest/ChangeEmailForm.js
"use client";

import { useState } from "react";
import AuthInput from "@/components/auth/AuthInput";
import PasswordInput from "@/components/auth/PasswordInput";
import { Alert, SubmitButton } from "@/components/auth/FormParts";
import { getAuthErrorMessage, requestEmailChange } from "@/lib/auth/auth.service";
import { emailChangeSchema, validate } from "@/lib/guest/validation";

export default function ChangeEmailForm({ currentEmail }) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState({ newEmail: "", password: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  const change = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setMessage(null);
    const { values: clean, errors: found } = validate(emailChangeSchema, values);
    setErrors(found ?? {});
    if (!clean) return;
    if (clean.newEmail === currentEmail) return setErrors({ newEmail: "That is already your email address." });

    setBusy(true);
    try {
      await requestEmailChange({ currentEmail, password: clean.password, newEmail: clean.newEmail });
      setValues({ newEmail: "", password: "" });
      setMessage({ kind: "success", text: `We sent a verification link to ${clean.newEmail}. Your email changes once you open it, and you will be asked to log in again.` });
    } catch (err) {
      const wrong = err?.code === "auth/invalid-credential" || err?.code === "auth/wrong-password";
      setMessage({ kind: "error", text: wrong ? "That password is incorrect, or this account signs in with Google. Google accounts change their email in the Google account." : getAuthErrorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return <button type="button" onClick={() => setOpen(true)} className="rounded-full border border-line px-5 py-2.5 font-medium transition-colors hover:bg-sand">Change email address</button>;
  }

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-md space-y-5 rounded-2xl border border-line bg-white p-5">
      <p className="text-[0.95rem] text-mute">For your security we ask for your password, then send a confirmation link to the new address.</p>
      {message && <Alert kind={message.kind}>{message.text}</Alert>}
      <AuthInput id="newEmail" name="newEmail" type="email" label="New email address" autoComplete="email" inputMode="email" value={values.newEmail} onChange={change} error={errors.newEmail} />
      <PasswordInput id="emailPassword" name="password" label="Current password" autoComplete="current-password" value={values.password} onChange={change} error={errors.password} />
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-line px-4 py-3.5 font-medium transition-colors hover:bg-sand">Close</button>
        <SubmitButton busy={busy}>Send link</SubmitButton>
      </div>
    </form>
  );
}
