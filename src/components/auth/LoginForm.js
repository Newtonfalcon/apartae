// src/components/auth/LoginForm.js
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AuthInput from "./AuthInput";
import PasswordInput from "./PasswordInput";
import GoogleSignInButton from "./GoogleSignInButton";
import { Alert, ConfigNotice, OrDivider, SubmitButton } from "./FormParts";
import { useAuth } from "@/hooks/useAuth";
import { loginWithEmail, loginWithGoogle, getAuthErrorMessage } from "@/lib/auth/auth.service";
import { loginSchema, validate } from "@/lib/auth/auth.validation";
import { getPostLoginPath } from "@/lib/auth/redirect";

export default function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const { status, user, setUser } = useAuth();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(null); // "email" | "google" | null

  // Already signed in? Skip the form (UX only; the server still verifies the session).
  useEffect(() => {
    if (status === "authenticated") router.replace(getPostLoginPath(user, next));
  }, [status, user, next, router]);

  const change = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  async function finish(signIn) {
    setFormError("");
    try {
      const profile = await signIn();
      setUser(profile);
      router.replace(getPostLoginPath(profile, next));
      router.refresh();
    } catch (err) {
      setFormError(getAuthErrorMessage(err));
      setBusy(null);
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    const { values: clean, errors: found } = validate(loginSchema, values);
    setErrors(found ?? {});
    if (!clean) return;
    setBusy("email");
    finish(() => loginWithEmail(clean));
  }

  function onGoogle() {
    setErrors({});
    setBusy("google");
    finish(loginWithGoogle);
  }

  return (
    <div>
      <ConfigNotice />
      <GoogleSignInButton onClick={onGoogle} busy={busy === "google"} disabled={busy !== null} />
      <OrDivider />
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError && <Alert>{formError}</Alert>}
        <AuthInput id="email" name="email" type="email" label="Email address" autoComplete="email" inputMode="email" value={values.email} onChange={change} error={errors.email} />
        <div>
          <PasswordInput id="password" name="password" label="Password" autoComplete="current-password" value={values.password} onChange={change} error={errors.password} />
          <p className="mt-2 text-right text-sm"><Link href="/forgot-password" className="font-medium underline underline-offset-4">Forgot password?</Link></p>
        </div>
        <SubmitButton busy={busy === "email"} disabled={busy !== null}>Log in</SubmitButton>
      </form>
    </div>
  );
}
