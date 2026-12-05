// src/components/auth/VerifyEmailPanel.js
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MailCheck } from "lucide-react";
import { Alert, SubmitButton } from "./FormParts";
import { useAuth } from "@/hooks/useAuth";
import { getAuthErrorMessage, resendVerificationEmail } from "@/lib/auth/auth.service";
import { ROLE_HOME } from "@/lib/auth/roles";

export default function VerifyEmailPanel() {
  const router = useRouter();
  const { user, setUser, signOut } = useAuth();
  const [message, setMessage] = useState(null); // { kind, text }
  const [cooldown, setCooldown] = useState(0);
  const [checking, setChecking] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function resend() {
    setSending(true);
    setMessage(null);
    try {
      await resendVerificationEmail();
      setCooldown(60);
      setMessage({ kind: "success", text: `We sent a new verification link to ${user.email}.` });
    } catch (err) {
      setMessage({ kind: "error", text: getAuthErrorMessage(err) });
    } finally {
      setSending(false);
    }
  }

  async function check() {
    setChecking(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/refresh", { method: "POST", credentials: "same-origin" });
      const data = await res.json();
      if (!res.ok) throw new Error();
      setUser(data.user);
      if (!data.user.emailVerified) {
        setMessage({ kind: "error", text: "We have not seen your verification yet. Open the link in the email, then check again." });
      }
    } catch {
      setMessage({ kind: "error", text: "We could not check your status. Please try again." });
    } finally {
      setChecking(false);
    }
  }

  if (user.emailVerified) {
    return (
      <div className="space-y-6">
        <Alert kind="success">Your email address is verified.</Alert>
        <button type="button" onClick={() => router.replace(ROLE_HOME[user.role] ?? "/")} className="w-full rounded-xl bg-ink px-6 py-3.5 font-medium text-paper transition-colors hover:bg-black">Continue</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-4 rounded-2xl bg-sand p-5">
        <MailCheck className="mt-0.5 size-6 shrink-0" />
        <p>We sent a verification link to <strong className="break-all">{user.email}</strong>. Open it on any device, then come back here.</p>
      </div>
      <p className="text-[0.95rem] text-mute">You can keep browsing Apartae, but some account features, including host and admin dashboards, require a verified email address.</p>
      {message && <Alert kind={message.kind}>{message.text}</Alert>}
      <form onSubmit={(e) => { e.preventDefault(); check(); }}>
        <SubmitButton busy={checking}>I have verified my email</SubmitButton>
      </form>
      <button
        type="button"
        onClick={resend}
        disabled={sending || cooldown > 0}
        className="w-full rounded-xl border border-line bg-white px-6 py-3.5 font-medium transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-60"
      >
        {cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend verification email"}
      </button>
      <p className="text-sm text-mute">
        Wrong address? <button type="button" onClick={signOut} className="font-medium text-ink underline underline-offset-4">Log out</button> and register again, or <Link href="/contact" className="font-medium text-ink underline underline-offset-4">contact support</Link>.
      </p>
    </div>
  );
}
