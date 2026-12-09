// src/components/guest/ProfileForm.js
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthInput from "@/components/auth/AuthInput";
import { Alert, SubmitButton } from "@/components/auth/FormParts";
import { useAuth } from "@/hooks/useAuth";
import { profileSchema, validate } from "@/lib/auth/auth.validation";

export default function ProfileForm({ initialName, email, emailVerified, endpoint = "/api/guest/profile" }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [fullName, setFullName] = useState(initialName);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setMessage(null);
    const { values, errors: found } = validate(profileSchema, { fullName });
    setErrors(found ?? {});
    if (!values) return;

    setBusy(true);
    try {
      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message);
      setUser(data.user);
      setFullName(data.user.fullName);
      setMessage({ kind: "success", text: "Your profile has been updated." });
      router.refresh();
    } catch (err) {
      setMessage({ kind: "error", text: err.message || "We could not save your changes. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-md space-y-5">
      {message && <Alert kind={message.kind}>{message.text}</Alert>}
      <AuthInput id="fullName" name="fullName" label="Full name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} error={errors.fullName} />
      <AuthInput id="email" label="Email address" value={email} readOnly disabled hint={emailVerified ? "Verified" : "Not verified yet"} />
      <SubmitButton busy={busy}>Save changes</SubmitButton>
    </form>
  );
}