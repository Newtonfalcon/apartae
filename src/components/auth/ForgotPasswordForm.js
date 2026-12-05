// src/components/auth/ForgotPasswordForm.js
"use client";

import { useState } from "react";
import AuthInput from "./AuthInput";
import { Alert, ConfigNotice, SubmitButton } from "./FormParts";
import { getAuthErrorMessage, requestPasswordReset } from "@/lib/auth/auth.service";
import { forgotPasswordSchema, validate } from "@/lib/auth/auth.validation";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setFormError("");
    const { values, errors: found } = validate(forgotPasswordSchema, { email });
    setErrors(found ?? {});
    if (!values) return;

    setBusy(true);
    try {
      await requestPasswordReset(values.email);
      setSent(true); // same message whether or not the address has an account
    } catch (err) {
      setFormError(getAuthErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <ConfigNotice />
      {sent && (
        <div className="mb-6">
          <Alert kind="success">If an account exists for that email, we have sent a link to reset your password. Check your inbox and spam folder.</Alert>
        </div>
      )}
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError && <Alert>{formError}</Alert>}
        <AuthInput id="email" name="email" type="email" label="Email address" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
        <SubmitButton busy={busy}>{sent ? "Send again" : "Send reset link"}</SubmitButton>
      </form>
    </div>
  );
}
