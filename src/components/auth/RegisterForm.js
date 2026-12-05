// src/components/auth/RegisterForm.js
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AuthInput from "./AuthInput";
import PasswordInput from "./PasswordInput";
import GoogleSignInButton from "./GoogleSignInButton";
import { Alert, ConfigNotice, OrDivider, SubmitButton } from "./FormParts";
import { useAuth } from "@/hooks/useAuth";
import { getAuthErrorMessage, loginWithGoogle, registerWithEmail } from "@/lib/auth/auth.service";
import { registerSchema, validate } from "@/lib/auth/auth.validation";
import { getPostLoginPath } from "@/lib/auth/redirect";

export default function RegisterForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const { status, user, setUser } = useAuth();
  const [values, setValues] = useState({ fullName: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    if (status === "authenticated") router.replace(getPostLoginPath(user, next));
  }, [status, user, next, router]);

  const change = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setFormError("");
    const { values: clean, errors: found } = validate(registerSchema, values);
    setErrors(found ?? {});
    if (!clean) return;

    setBusy("email");
    try {
      // The form never sends a role. The server creates every profile as "guest".
      const { user: profile } = await registerWithEmail(clean);
      setUser(profile);
      router.replace("/verify-email");
      router.refresh();
    } catch (err) {
      setFormError(getAuthErrorMessage(err));
      setBusy(null);
    }
  }

  async function onGoogle() {
    setFormError("");
    setBusy("google");
    try {
      const profile = await loginWithGoogle();
      setUser(profile);
      router.replace(getPostLoginPath(profile, next));
      router.refresh();
    } catch (err) {
      setFormError(getAuthErrorMessage(err));
      setBusy(null);
    }
  }

  return (
    <div>
      <ConfigNotice />
      <GoogleSignInButton onClick={onGoogle} busy={busy === "google"} disabled={busy !== null}>Sign up with Google</GoogleSignInButton>
      <OrDivider />
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError && <Alert>{formError}</Alert>}
        <AuthInput id="fullName" name="fullName" label="Full name" autoComplete="name" value={values.fullName} onChange={change} error={errors.fullName} />
        <AuthInput id="email" name="email" type="email" label="Email address" autoComplete="email" inputMode="email" value={values.email} onChange={change} error={errors.email} />
        <PasswordInput id="password" name="password" label="Password" autoComplete="new-password" hint="At least 8 characters, with a letter and a number." value={values.password} onChange={change} error={errors.password} />
        <PasswordInput id="confirmPassword" name="confirmPassword" label="Confirm password" autoComplete="new-password" value={values.confirmPassword} onChange={change} error={errors.confirmPassword} />
        <SubmitButton busy={busy === "email"} disabled={busy !== null}>Create account</SubmitButton>
      </form>
    </div>
  );
}
